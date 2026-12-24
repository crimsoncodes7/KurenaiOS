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
        { std: { premises: ["The right act is the one with the best results.", "Of the two things you could do, helping has the better results."], conclusion: "Helping is the right act." } },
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
      { q: "Apply · It is one in the morning. Sam scores his loud music: strong, long, certain and right now. \"The sum says yes,\" he decides. What did he leave out?", options: ["Intensity: how strong his own pleasure is", "Extent: everyone else it reaches", "Propinquity: how soon the pleasure will come"], a: 1, apply: true, concept: "hedonic-calculus",
        why: ["He counted that. It is the first thing he scored.", "The people next door are in the sum too, and at one in the morning their score won't be a plus.", "He counted that as well: right now."] }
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

  /* ================= P1.11 Better pleasures and better rules ================= */
  C({ id: "higher-pleasures", name: "Higher pleasures", lesson: "P1.11", gist: "Mill's claim that some pleasures are better in kind, not only bigger.",
    keyPoints: ["Mill says that pleasures differ in quality, not only in amount", "The test is people who know both kinds well", "A pleasure is higher if they wouldn't swap it for any amount of the other", "Critics ask whether that still makes pleasure the only good"],
    cards: [["What did Mill add to Bentham's account of pleasure?", "Quality. Some kinds of pleasure are better than others, and not only because there is more of them."],
      ["How does Mill decide which of two pleasures is higher?", "He asks people who know both well. If they wouldn't give one up for any amount of the other, it is the higher."],
      ["What is the main objection to Mill's higher pleasures?", "If something other than pleasure makes them better, then pleasure isn't the only good after all."]],
    links: [{ to: "hedonic-calculus", type: "corrects" }, { to: "eudaimonia", type: "leans towards" }] });
  C({ id: "rule-utilitarianism", name: "Rule utilitarianism", lesson: "P1.11", gist: "An act is right if it keeps to the rules that would do most good.",
    keyPoints: ["Act utilitarianism puts each act to the test, one at a time", "Rule utilitarianism puts the rules to the test, and then judges acts by the rules", "So an act can be wrong even if it would do a little more good this once", "Critics say that it either worships rules or turns back into act utilitarianism"],
    cards: [["Act and rule utilitarianism: what is the difference?", "Act: the right act is the one with the best results. Rule: the right act keeps to the rules that would have the best results if people lived by them.", "distinction"],
      ["Why might a rule utilitarian keep a promise that isn't worth keeping this time?", "Because a rule of keeping promises does more good than a rule that lets you break them when you see fit."],
      ["What is the \"collapse\" objection to rule utilitarianism?", "If you add an exception whenever breaking the rule does more good, the rule ends up saying \"do whatever does most good\"."]],
    links: [{ to: "consequentialism", type: "is a kind of" }, { to: "universal-law", type: "compare with" }, { to: "rights-as-limits", type: "tries to explain" }] });
  R("higher-pleasures", {
    explain: { q: "Explain to a friend how Mill would decide whether a great novel is a better pleasure than a phone game." },
    evaluate: judge("A town has money for one thing: a small theatre, or a games arcade. A vote goes two to one for the arcade. \"Most of them have never been to a play,\" says a councillor. \"People who know both would choose the theatre, so that is what we should build.\"",
      "Is the councillor right?",
      "Takes a side, and says whether some pleasures should count for more",
      "Gives the best point for the other side",
      "Names something you would want to find out, or a change that would alter your answer") });
  R("rule-utilitarianism", {
    evaluate: judge("A hospital has a rule: one visitor at a bed. A nurse turns away a patient's second son, though the ward is empty and he has come a long way. \"If I bend it for you,\" she says, \"I can't hold it for anyone.\"",
      "Did she do the right thing?",
      "Takes a side, and says what the rule is for",
      "Gives the best point for the other side",
      "Says what exception, if any, you would write into the rule, and what that might cost") });
  L({ id: "P1.11", n: 2, unit: "P1.U2", title: "Better pleasures and better rules", kind: "explain",
    can: "Say how Mill changed Bentham's view, and tell act utilitarianism from rule utilitarianism.",
    concepts: ["higher-pleasures", "rule-utilitarianism"], main: "rule-utilitarianism", sittings: [2],
    prompt: { q: "Explain to a friend how an act utilitarian and a rule utilitarian would each decide whether to break a promise." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren has been matching coloured sweets on his phone for an hour. \"I'm having a lovely time,\" he says, \"and you're frowning at a poem. By Bentham's sum, I'm winning.\" Kurenai turns a page. \"Would you give up every story you love, for ever, if I gave you enough sweets?\" His thumb stops." },
        { vote: { q: "You must give up one for the rest of your life. Which?", options: ["Every story: books, films, manga", "Every bit of silly fun: puzzles, memes, sweets on a phone", "I can't weigh them against each other"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Is a pleasure just a pleasure?" },
        { p: "Push-pin was a simple game, played with pins. Bentham was happy to follow his sum wherever it led:" },
        { callout: { t: "Bentham: only the amount counts", body: "\"Prejudice apart, the game of push-pin is of equal value with the arts and sciences of music and poetry.\" (Bentham, The Rationale of Reward, 1825, book III, ch. I) If the game gives more pleasure, he adds, it is worth more." } },
        { p: "John Stuart Mill (1806–1873) grew up on Bentham's ideas. He kept the view and changed the sum." },
        { callout: { t: "Mill: the kind counts too", body: "\"some kinds of pleasure are more desirable and more valuable than others\" (Mill, Utilitarianism, 1863, ch. II)" } },
        { list: ["His test: ask people who know both kinds well.", "Suppose they choose one even though it brings more discontent, and wouldn't swap it for any amount of the other. Then it is a higher pleasure.", "He thought that pleasures of thought, feeling and imagination would pass."] },
        { h: "One act, or the rule?" },
        { p: "There is a second question that Bentham's sum leaves open. What exactly are we testing?" },
        { table: { head: ["Question", "Act utilitarian", "Rule utilitarian"], rows: [["What is tested", "This act, this once", "The rule, if people lived by it"], ["What is right", "The act with the best results", "The act that the best rules allow"], ["A promise you regret", "Break it if that does more good", "Keep it, if the best rule says keep it"]] } },
        { concepts: ["higher-pleasures", "rule-utilitarianism"] }
      ] },
      { t: "The case", blocks: [
        { h: "Mei's secret" },
        { p: "Mei tells you something in confidence. It is nothing dangerous, only awkward. You are sure that telling one friend would do a little more good than harm: he would be kinder to her." },
        { map: { rows: [{ t: "Tell him.", j: null, d: 0 }, { t: "This once, a little more good than harm would come of it.", j: "because", d: 1 }, { t: "People who pass on secrets whenever it seems to help aren't told any more secrets.", j: "but", d: 1 }, { t: "Being able to confide in somebody does a great deal of good.", j: "because", d: 2 }], caption: "The act utilitarian looks at the first reason, and at any harm done this time. The rule utilitarian tests the whole habit." } },
        { list: ["Act: if you are really sure, tell him. Count the risk to trust as one more harm.", "Rule: \"Keep secrets, unless someone is in danger\" does more good than \"Tell when it seems to help\". So don't."] },
        { h: "Which was Mill?" },
        { p: "Readers still argue. He says that right acts are those that tend to promote happiness, which sounds like testing acts." },
        { p: "But he also says that some acts are wrong because they are of a kind \"which, if practised generally, would be generally injurious\" (Utilitarianism, ch. II). That sounds like testing rules." },
        { h: "Rules you carry with you" },
        { p: "On one thing he is clear. You needn't start every choice from nothing. Sailors don't work out the stars afresh on each voyage: they take tables that were worked out beforehand. \"Don't lie\" and \"keep your word\" are our tables, drawn up from long experience and open to correction." }
      ] },
      { t: "The pushback", blocks: [
        { h: "Against higher pleasures" },
        { list: ["Plenty of people know both, and still choose the sofa. Mill says that they give in to temptation, or have lost the taste. Is that an answer, or an excuse?", "People who love poetry were mostly taught to. Is their choice evidence, or only habit?", "If poetry is better because it is nobler, then something besides pleasure is good. Has Mill quietly left Bentham's view behind?"] },
        { p: "His best reply is a question. Would you swap your whole life for that of a perfectly contented pig? If not, then something about quality matters to you too." },
        { h: "Against rules: a trap with two sides" },
        { list: ["Keep the rule even when you can see that breaking it is better, and critics ask why. If good results are the point, that is worshipping a rule (J. J. C. Smart, 1973).", "Add an exception each time breaking it is better, and you end up with one long rule: do whatever does most good. You are back at the act (David Lyons, 1965)."] },
        { h: "The reply" },
        { p: "Rules have to be taught, remembered and trusted. A rule with a hundred exceptions is none of those. So the best rules are short, and one of them says that you may break the others to prevent a disaster (Brad Hooker, 2000)." },
        { callout: { t: "Where they really disagree", body: "Both sides want the best results. One trusts you to see them, case by case. The other thinks that people in a hurry, with something to gain, are poor judges. Which describes you?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "How does Mill's view of pleasure differ from Bentham's?", options: ["Kinds of pleasure differ in quality too", "Pleasure isn't really worth wanting at all", "Only your own pleasure needs to count"], a: 0,
        why: ["For Bentham only the amount matters. For Mill, some kinds are better, however much there is of the others.", "He still thinks that happiness is what counts. He argues about what it is made of.", "Neither of them thought so. Everyone's happiness counts the same."] },
      { q: "What does a rule utilitarian put to the test of results?", options: ["Each act, at the moment you do it", "The laws of the country that you live in", "The rules that people could live by"], a: 2,
        why: ["That is the act utilitarian. The rule utilitarian goes one step back.", "A law can be a bad rule. It has to pass the test like any other.", "First find the rules that would do most good. Then judge the act by them."] },
      { q: "Apply · Leo has seen every silly video there is, and read widely too. He says he'd never give up reading for any number of videos, though books often make him sad. What would Mill make of this?", options: ["Nothing: one person's taste proves nothing", "Evidence that reading is a higher pleasure", "A sign that Leo doesn't really enjoy reading"], a: 1, apply: true, concept: "higher-pleasures",
        why: ["Mill would want to ask others like him. But the word of somebody who knows both is just what he looks for.", "Leo knows both, and no amount of one makes up for the other, sadness included. That is Mill's test.", "Being sad is not the same as not caring. He would still not swap it."] },
      { q: "Apply · You are alone, and late. Walking over the new grass would save you a minute, and one pair of feet does no harm. A sign says keep off. What would a rule utilitarian ask?", options: ["What if everyone in a hurry did this?", "Will anyone notice that it was you?", "Is one minute worth a few bent blades of grass?"], a: 0, apply: true, concept: "rule-utilitarianism",
        why: ["\"Cross when you're late\" would leave no grass at all. That is what is tested, not your one walk.", "Being seen changes what happens to you. It doesn't change what the rule would do.", "That is the act utilitarian's question. For one walk, the answer may well be yes."] },
      { q: "Apply · Zara keeps her rule, \"never be late with work\", by handing in a report that she has just found to be wrong. Correcting it would take an hour, and her boss would much rather wait. What would an act utilitarian say?", options: ["She was right: a good rule is there to be kept", "She was right, if she meant well", "She was wrong: waiting did more good"], a: 2, apply: true, concept: "rule-utilitarianism",
        why: ["That is what critics call rule worship. The act utilitarian asks what the rule did this time.", "Meaning well isn't the test. What came of it is.", "Everyone was worse off for it. For the act utilitarian, that settles the matter."] }
    ],
    stories: "Give your healer a rule: never tell a patient's secret. Then find the one patient whose secret would save a friendship. Your reader should want the rule broken, and see at once what breaking it would cost.",
    ref: "Mill: some pleasures are better in kind, as people who know both can tell. Act utilitarianism tests this act. Rule utilitarianism tests the rule, then judges the act by it. The worry: worship the rule, or keep adding exceptions until only the act is left.",
    dialogue: { id: "P1.11", title: "Enough sweets", start: "a",
      nodes: {
        a: q("ren", "thinking", "I tried it in my head. A thousand hours of sweets, or one good story. I'd keep the story. Does that prove Mill right?", [
          c("Yes: you know both, and you chose.", ["know both", "chose", "yes"], "b1", "You took Ren's choice as evidence, as Mill would."),
          c("No, it only shows what you like.", ["only", "like", "taste"], "b2", "You said that Ren's choice was only his taste."),
          c("Perhaps the story just gives you more pleasure.", ["more pleasure", "gives", "perhaps"], "b2", "You thought that Bentham could explain it: the story simply gives more.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "And if someone else, who knows both, picked the sweets?", [
          c("Then ask more people who know both.", ["ask", "more", "people"], "c", "You would ask more people who know both."),
          c("Then he's missing something.", ["missing", "wrong"], "c", "You thought that he must be missing something.")],
          c("", [], "c", "You wondered what to do when the judges disagree.")),
        b2: q("kurenai", "thinking", "Then try this. He may have as many sweets as he likes, for as long as he likes. Is there an amount that would win?", [
          c("No amount would. It's a different kind.", ["no amount", "different", "kind"], "c", "You came round to a difference in kind."),
          c("Yes, if there were enough of it.", ["yes", "enough"], "c", "You held that enough of anything could win.")],
          c("", [], "c", "You looked for an amount that could win.")),
        c: q("ren", "amused", "I promised to finish that story by tonight. It turns out to be dull. Nobody will know if I stop. Well?", [
          c("Stop. Nobody loses anything.", ["stop", "loses", "nobody"], "e1", "You judged the one act, and let him stop."),
          c("Finish. A promise should mean something.", ["finish", "promise", "mean"], "e2", "You looked past this story to what promises are for."),
          c("Stop, but only if promises to yourself don't count.", ["yourself", "count", "only"], "e3", "You asked what kind of promise it was.")],
          c("", [], "e1", "You decided about Ren's dull story.")),
        e1: end("kurenai", "pleased", "The act utilitarian's answer. Just check that you would give it again tomorrow, and the day after."),
        e2: end("ren", "conceding", "Fine. Chapter nineteen. If it gets any duller, I shall want an exception."),
        e3: end("kurenai", "pleased", "You are writing an exception into the rule. A short one, and a sensible one. The hard part is knowing when to stop.")
      } }
  });

  /* ================= P1.12 One to save five? (contested: a position) ================= */
  C({ id: "rights-as-limits", name: "Rights as limits", lesson: "P1.12", gist: "A right marks what may not be done to you, even for a better total.",
    keyPoints: ["A right limits what others may do to you", "It isn't one more thing to add up: it says which sums you may act on", "Behind it: people are separate, so nobody lives the gain that pays for another's loss", "Hard question: does the limit hold however much is at stake?"],
    cards: [["What does it mean to treat a right as a limit?", "It rules some acts out, even when they would give a better total. It isn't weighed as one more plus or minus."],
      ["Why can I accept pain at the dentist's for my own good, when you can't hurt one person for another's good?", "I get the gain that repays my pain. The other person never does: people are separate."],
      ["What puzzle do rights as limits have to answer?", "If breaking a right is so bad, why not break one to stop five others being broken?"]],
    links: [{ to: "consequentialism", type: "sets limits on" }, { to: "humanity-formula", type: "supported by" }, { to: "acts-and-omissions", type: "leans on" }] });
  C({ id: "integrity-objection", name: "The integrity objection", lesson: "P1.12", gist: "If only totals count, your deepest commitments are just one more number.",
    keyPoints: ["The objection comes from Bernard Williams (1973)", "Some commitments make you who you are", "Counting only totals treats them as one more item in the sum", "So it asks you to drop them whenever other people's plans tip the total", "It is about how you must see your own acts, not only about the answer"],
    cards: [["What does the integrity objection say is wrong with counting only totals?", "It treats the commitments that make you who you are as one more item in the sum, to be dropped when the total says so."],
      ["In Williams's story, why is George told to take the weapons job?", "Because if he refuses, someone keener will take it and do more harm. The total comes out better with George in the post."]],
    links: [{ to: "consequentialism", type: "objects to" }, { to: "demandingness", type: "a cousin of" }] });
  R("rights-as-limits", {
    explain: { q: "Explain to a friend why somebody might refuse to harm one person even to save five." } });
  R("integrity-objection", {
    explain: { q: "Explain to a friend why George might refuse the job, even if he agrees that the result will be worse." } });
  L({ id: "P1.12", n: 3, unit: "P1.U2", title: "One to save five?", kind: "contested",
    can: "Say why a better total might not be enough, and take a position on when it is.",
    concepts: ["rights-as-limits", "integrity-objection"], main: "rights-as-limits", sittings: [2],
    prompt: { q: "May you harm one person to save five?", options: ["Yes: five lives count for more than one", "No: a person has rights that no total can override", "Sometimes: turning a danger aside is not the same as using someone", "Only when the numbers are enormous"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren reads the puzzle aloud. \"Five patients will die without a transplant. A healthy visitor is a match for all five. The surgeon could save them, at the cost of one life. Nobody would ever find out.\" He puts the book down. \"Five is more than one. So why does it feel so wrong?\"" },
        { vote: { q: "Should the surgeon do it, without the visitor's consent?", options: ["Yes: five lives against one", "No, and it isn't close", "No, but only because of what it would lead to", "I'm not sure"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "An argument that seems to work" },
        { std: { premises: ["The right act is the one with the best results.", "The surgeon can save five and lose one, or save one and lose five. The first is the better result."], conclusion: "The surgeon should do it." } },
        { p: "It is valid. Most people reject the conclusion. So something above the line has to go. Many philosophers say that it is the first premise. Here are three of their reasons." },
        { h: "1. Rights are limits" },
        { list: ["The visitor's body and life are his. They aren't there to be spent on others.", "On this view a right isn't a big number in the sum. It marks which sums you may act on at all (Robert Nozick, 1974)."] },
        { h: "2. People are separate" },
        { list: ["You sit through a filling now, so that your tooth won't hurt later. One person has the pain and the gain.", "Nobody lives six lives at once. The visitor loses everything, and nothing pays him back.", "Adding up across people treats them as if they were one big person (John Rawls, 1971)."] },
        { h: "3. Integrity" },
        { p: "Bernard Williams (1973) tells of George, a chemist who is against chemical and biological weapons. He needs work badly, and his family is struggling. He is offered a job in a laboratory that develops them. If he says no, somebody keener will take it, and will do more harm." },
        { list: ["The total says: take the job.", "But being against these weapons isn't a taste of George's. It is part of who he is.", "To Williams, asking George to weigh it like any other plus or minus cuts him off from his own acts."] },
        { concepts: ["rights-as-limits", "integrity-objection"] }
      ] },
      { t: "The case", blocks: [
        { h: "The same numbers, different answers" },
        { p: "Now a runaway wagon is heading for five workers. Philippa Foot (1967) and Judith Jarvis Thomson (1976, 1985) used cases like these, and the surgeon's too, to find out what we really object to." },
        { table: { head: ["Case", "What you would do", "Chose to do it"], rows: [["Switch", "Send the wagon down a side track, where there is one worker", "81%"], ["Loop", "The same, but the side track loops back, and only that worker's body stops the wagon", "72%"], ["Footbridge", "Push a large stranger into its path", "51%"]] } },
        { evidence: { tag: "robust", t: "The same order everywhere", body: "70,000 people in 42 countries said what should be done in all three cases. In every country Switch was chosen most and Footbridge least, though the numbers varied a great deal. They were volunteers on a website, and those who gave their details were mostly men and mostly under 32. The table gives averages over the countries.", src: "Awad, Dsouza, Shariff, Rahwan & Bonnefon 2020" } },
        { list: ["In each case one is lost and five are saved. The totals are the same.", "One suggestion: in Switch nobody is used. The five would be saved even if the side track were empty. On the footbridge, the stranger is the tool. So is the surgeon's visitor.", "The trouble is Loop. Without that one worker's body the five would die, and most people still chose it. So being used can't be all that people object to (Thomson, 1985, made the same point).", "This shows what people think. Whether they are right is another question."] },
        { h: "It needn't be life and death" },
        { p: "Thirty pupils laugh at a cruel nickname: +1 each, let's say. One boy goes home miserable: −20. Thirty take away twenty leaves +10. If only the total counts, the joke was a good thing. Is that the total going wrong, or our scoring?" }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case for counting" },
        { list: ["Look further ahead. If hospitals did this, nobody would dare to visit one. Even counting only results, the rule must be: never.", "\"But nobody would find out.\" No real surgeon could be sure of that. Our feelings were trained on real life, so perhaps we shouldn't trust them on a case this strange.", "Refusing isn't free. Five people die, and each of them was separate too. Who speaks for them?", "If breaking a right is so terrible, why not break one to stop five others being broken?", "People have held to awful things as \"part of who I am\". Being deeply felt doesn't make a commitment right."] },
        { h: "The best case for limits" },
        { list: ["The surgeon is wrong even if nobody ever finds out. \"People might hear of it\" is the wrong reason.", "A right isn't a score to be kept high. It is something you owe to this person, in front of you.", "If any of us may be used whenever the total says so, none of us is safe, and none of us is quite our own."] },
        { h: "And in between" },
        { p: "Some think that rights hold until the stakes become vast, and then give way. That sounds sensible. The trouble is saying where. A thousand lives? A million? And why there?" },
        { callout: { t: "Where they really disagree", body: "Both sides think that five deaths are worse than one. They disagree about whether \"which result is better?\" and \"what may I do?\" are the same question. Are they?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Somebody who sees rights as limits rejects one step of the argument for the surgeon. Which one?", options: ["That five saved is a better result than one saved", "That the best results always make an act right", "That the five patients need the transplants"], a: 1,
        why: ["They can agree with this. Five deaths are worse than one.", "They say that some acts are ruled out before any adding up begins.", "That is part of the story. Doubting it dodges the puzzle."] },
      { q: "\"People are separate.\" What is the point of saying this against adding up totals?", options: ["Nobody lives the gain that pays for another's loss", "People who live apart don't owe one another anything", "It is quite impossible to compare two people's pains"], a: 0,
        why: ["At the dentist's, the pain and the gain are both yours. Between two people, one pays and the other is paid.", "It isn't about distance. The visitor and the patients are in the same building.", "That is a different worry, about measuring. This one would remain even if you could measure perfectly."] },
      { q: "Apply · A clip of Freya tripping on stage would make 500 pupils laugh. She asks them not to post it. What would somebody who sees rights as limits say?", options: ["Post it: 500 laughs outweigh one bad evening", "Post it only if the laughs outlast the hurt", "Don't: her no holds, whatever the total"], a: 2, apply: true, concept: "rights-as-limits",
        why: ["That is the sum. The limit is there to stop exactly this kind of sum.", "Still a sum, only a longer one.", "It is for her to say. More laughs would not change that, on this view."] },
      { q: "Apply · Amira never helps anyone to cheat. A friend begs her to write his essay. \"If you won't, I'll pay someone, and I'll be worse off.\" How would Williams put her objection?", options: ["They would be caught, so it would turn out badly", "Her honesty is made just one more number", "The friend is probably lying about paying"], a: 1, apply: true, concept: "integrity-objection",
        why: ["That is an answer about results. Suppose they would never be caught: she still has an objection.", "Whatever her friend threatens to do next, she is asked to drop what she stands for as soon as the total tips.", "Perhaps he is. But then she would only be doubting the facts, and Williams's point grants them."] },
      { q: "A utilitarian agrees that the surgeon must not do it. Which of these could be her reason?", options: ["If surgeons did this, people would fear hospitals", "His body is his own, whatever comes of using it", "A caring surgeon could never bring herself to do it"], a: 0,
        why: ["That is about results: the harm that the practice would do. It can fit her view.", "That is a limit on sums, which she doesn't accept as the last word.", "That is close to the integrity objection. It is about who the surgeon is, not about how things turn out."] }
    ],
    stories: "\"One life for the whole city\" is an old bargain. Don't let your reader off with a third way out. Show the person who counted, the person who refused to count, and what each of them has to live with.",
    ref: "Rights as limits: some acts are ruled out, whatever the total. People are separate: nobody lives the gain that pays for another's loss. Integrity (Williams): my deepest commitments aren't one more number. The reply: look at all the results, and at the five.",
    dialogue: { id: "P1.12", title: "Five is more than one", start: "a",
      nodes: {
        a: q("ren", "serious", "Five is more than one. That's just counting! So why shouldn't the surgeon do it?", [
          c("The visitor isn't his to use.", ["visitor", "use", "his"], "b1", "You said that the visitor isn't there to be used."),
          c("Nobody would trust hospitals again.", ["trust", "hospital", "nobody"], "b2", "You pointed to what it would do to trust."),
          c("Maybe he should. It's five lives.", ["maybe", "should", "five"], "b3", "You were ready to follow the numbers.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "thinking", "Then the wagon. You can turn it from five people towards one. Is he yours to use?", [
          c("He isn't being used. He's only in the way.", ["used", "way", "only"], "c", "You drew a line between using someone and turning a danger aside."),
          c("I wouldn't turn it either.", ["wouldnt", "either"], "c", "You kept your hands off the switch as well.")],
          c("", [], "c", "You compared the switch with the surgeon.")),
        b2: q("kurenai", "curious", "Suppose it stayed secret for ever. Would it be all right then?", [
          c("No. So trust wasn't my real reason.", ["no", "real", "wasnt"], "c", "You found that trust wasn't your real reason."),
          c("If it truly did, then yes.", ["truly", "yes"], "c", "You held on to results, even in the dark."),
          c("Nothing stays secret for ever.", ["nothing", "stays"], "c", "You said that no surgeon could count on a secret.")],
          c("", [], "c", "You tested your reason on a perfect secret.")),
        b3: q("ren", "surprised", "Really? And if you were the visitor?", [
          c("I'd hate it. But that isn't an argument.", ["hate", "argument"], "c", "You separated what you would feel from what is right."),
          c("Then I'd say no. So I'd better say no now.", ["say no", "better", "now"], "c", "You changed your answer when the visitor was you.")],
          c("", [], "c", "You put yourself in the visitor's place.")),
        c: q("kurenai", "thinking", "Now make it a million, instead of five. Does your answer move?", [
          c("Yes. At some point the numbers win.", ["point", "numbers", "yes"], "e1", "You let the numbers win in the end."),
          c("No. A limit is a limit.", ["limit", "no"], "e2", "You held the limit, whatever the number."),
          c("It was already yes at five.", ["already", "at five"], "e3", "You had said yes at five, so a million changed nothing.")],
          c("", [], "e1", "You tried your answer on a million.")),
        e1: end("kurenai", "thinking", "Many people land there. The work left to do is saying where the line is, and why it isn't one person further on."),
        e2: end("ren", "thinking", "I respect that. I'd still want you to look at the million, and tell them why."),
        e3: end("kurenai", "pleased", "You are consistent, and that is rarer than you think. Keep the visitor's side of it in view, though. He would like a word.")
      } }
  });

  /* ================= P1.13 The good will ================= */
  C({ id: "good-will", name: "The good will", lesson: "P1.13", gist: "Kant's one thing that is always good: a will set on doing right because it is right.",
    keyPoints: ["Kant says that only a good will is good in every situation", "Cleverness, courage and even happiness can go bad in the wrong hands", "Its worth doesn't depend on whether it succeeds", "It means really trying, not just wishing or meaning well"],
    cards: [["What does Kant say is the only thing good without qualification?", "A good will: being set on doing what is right because it is right."],
      ["Why isn't courage always good, according to Kant?", "It can serve a bad purpose. A brave cheat does more harm than a timid one."],
      ["A good will tries its hardest and fails. What does Kant say about its worth?", "It keeps all of its worth, which never came from the results. But it must really have tried."]],
    links: [{ to: "consequentialism", type: "contrasts with" }, { to: "duty-and-inclination", type: "shows in" }, { to: "universal-law", type: "is guided by" }, { to: "virtue", type: "compare with" }] });
  C({ id: "duty-and-inclination", name: "Duty and inclination", lesson: "P1.13", gist: "Doing something because it is right, or because you feel like it.",
    keyPoints: ["An inclination is something you feel drawn to do, kind feelings included", "Acting from duty is doing a thing because it is right", "An act can match duty and still be done for another reason", "For Kant, only acting from duty has moral worth", "He doesn't say that the feeling spoils it: he asks what you were relying on"],
    cards: [["Acting from duty and acting in line with duty: what is the difference?", "In line with duty: you did the right thing, for whatever reason. From duty: you did it because it was right.", "distinction"],
      ["What does Kant mean by an inclination?", "Something you feel drawn to do, such as from liking, fear, hope of gain or sympathy."],
      ["Why does Kant give no moral worth to helping only because you enjoy it?", "The feeling led you to the right act by luck. On another day it might not, or might lead you wrong."]],
    links: [{ to: "good-will", type: "tests for" }, { to: "habituation", type: "contrasts with" }, { to: "friendship-of-virtue", type: "sits uneasily with" }] });
  R("good-will", {
    evaluate: judge("Two neighbours try to help an old man with his garden. Ade means well, works hard all day, and pulls up the wrong plants by an honest mistake. Bix only wants to be seen helping. He does an hour, and it is done perfectly.",
      "Whose help was better?",
      "Picks one, and says what \"better\" is measuring here",
      "Gives the best point for the other neighbour",
      "Names a job where you would answer the other way") });
  R("duty-and-inclination", {
    explain: { q: "Explain to a friend how two people can do exactly the same right thing, and Kant think only one of them deserves moral credit." },
    evaluate: judge("Rosa visits her grandmother every Sunday because she loves going. Her brother Teo finds the visits dull. He goes every Sunday too, because he thinks that he should. Their grandmother has noticed which of them looks at the clock.",
      "Who deserves more credit?",
      "Takes a side, and says what the credit is for",
      "Gives the best point for the other one",
      "Says what you would need to know about Rosa, or Teo, to change your mind") });
  L({ id: "P1.13", n: 4, unit: "P1.U2", title: "The good will", kind: "explain",
    can: "Say why Kant looks at the reason behind an act, and what he does and doesn't mean by duty.",
    concepts: ["good-will", "duty-and-inclination"], main: "good-will", sittings: [2],
    prompt: { q: "Explain to a friend what Kant means by a good will, and why he thinks that nothing else is always good." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The shopkeeper counts the change back into a five-year-old's hand, right to the last penny. \"There's an honest man,\" says Ren. \"I asked him about it once,\" says Kurenai. \"He said, 'Parents talk.'\" Ren looks back at the shop. \"…It's still the right change.\"" },
        { vote: { q: "Does the shopkeeper deserve moral credit?", options: ["Yes: the child got the right change", "A little: he could have cheated", "None: he did it for himself"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "What is good, whatever happens?" },
        { p: "Bentham looks at what an act leads to. Immanuel Kant (1724–1804), a German philosopher, looks the other way: at what the act comes from." },
        { callout: { t: "How his book begins", body: "\"Nothing can possibly be conceived in the world, or even out of it, which can be called good, without qualification, except a good will.\" (Kant, Groundwork of the Metaphysics of Morals, 1785, section 1, trans. T. K. Abbott)" } },
        { p: "\"Without qualification\" means with no \"but it depends\". Try some other good things:" },
        { table: { head: ["Good thing", "Is it always good?"], rows: [["Cleverness", "Not in a swindler"], ["Courage", "Not in a bully"], ["A cool head", "Not in a villain: Kant's own example"], ["Money, power, health", "They can make a person proud and overbearing"], ["Happiness", "Not when it is a cheat enjoying his winnings"], ["A good will", "Yes: it is what puts the others to good use"]] } },
        { list: ["A good will is set on doing what is right, because it is right.", "It isn't a kind nature, or vaguely meaning well. Kant asks for every effort you can make, not a mere wish.", "If you try your hardest and still fail, the good will keeps its worth. It would shine \"like a jewel\", he says, \"by its own light\" (the same section)."] },
        { concepts: ["good-will", "duty-and-inclination"] }
      ] },
      { t: "The case", blocks: [
        { h: "The same change, three reasons" },
        { p: "Kant uses a shopkeeper too. Picture three of them, each giving a child the right change. Only the reason is different." },
        { table: { head: ["Because…", "What moves him", "Moral worth, for Kant"], rows: [["\"Parents talk.\"", "His own gain", "None"], ["\"I'm so fond of children.\"", "Inclination: a feeling he happens to have", "None, though it is nice of him"], ["\"It's her money.\"", "Duty: it is right", "Yes"]] } },
        { list: ["All three acted in line with duty. Only the third acted from duty.", "Now take the reason away. Parents stop talking, or this child is a rude one. Who still gives the right change?"] },
        { h: "The hard example" },
        { p: "Somebody helps others because it gives him joy. Kant calls that amiable. Then a sorrow of his own fills his mind, and all the feeling goes. He sees a person who needs help, feels nothing, and helps, because he should." },
        { callout: { t: "Kant's verdict", body: "\"then first has his action its genuine moral worth.\" (Kant, Groundwork, 1785, section 1, trans. T. K. Abbott)" } },
        { p: "Why? A kind feeling can point the wrong way. It can make you cover up for a friend who cheats. When it does point the right way, that is partly luck." },
        { h: "Do people care about motives?" },
        { evidence: { tag: "robust", t: "Good done for gain can count against you", body: "People read about a shop owner who spent millions to improve his company's name. They liked him less if the money went to a children's hospital than if it went on advertising. But when each story added the other thing he could have done with the money, the hospital gift was liked more. A larger repeat of two of the experiments, with its plan fixed beforehand, found the same. The stories were made up. They show how we judge, not whether we should.", src: "Newman & Cain 2014; repeated by Alcala and others 2022" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The friend at your bedside" },
        { p: "You are in hospital. A friend comes to see you, and you thank her. \"Not at all,\" she says. \"It was my duty.\" Something has gone wrong. You wanted her to come because she likes you (Michael Stocker, 1976)." },
        { list: ["Aristotle would agree. For him, a good person enjoys acting well. Having to force yourself is a sign that you aren't there yet.", "So is Kant praising the wrong person?"] },
        { h: "What Kant didn't say" },
        { list: ["He didn't say that feelings spoil an act, or that you should be cold. You can love your friend and also be someone who would have come anyway.", "The sad helper is a test case. With the feeling gone, we can see what else was there.", "Barbara Herman (1981) defends him: duty can work as a limit on your other reasons. Let affection bring you to the hospital, and let duty stop you from missing the visit you promised."] },
        { h: "\"But look what happened!\"" },
        { p: "Someone with a splendid will and poor judgement can do a lot of harm. Bentham's side would say: praise good motives by all means, because they usually lead to good results. Kant's side answers that results are partly luck. What you set out to do is yours." },
        { callout: { t: "Two questions, not one", body: "\"Was that the right thing to do?\" and \"Does she deserve credit for it?\" can have different answers. The shopkeeper did the right thing. Most of this argument is about the second question." } },
        { p: "There is a gap left. A good will does what is right because it is right. But how does it know what is right? That is P1.14." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Why does Kant say that courage isn't good without qualification?", options: ["It is much rarer than people think it is", "It can be put to a bad use", "It is a feeling, and feelings are bad"], a: 1,
        why: ["How rare it is has nothing to do with it.", "A brave thief is worse than a timid one. What makes courage good is the will behind it.", "He doesn't think that feelings are bad. He says that they aren't what gives an act its moral worth."] },
      { q: "What does it mean to act from duty, and not only in line with it?", options: ["To do it although you hate every minute", "To do it because somebody has ordered you to", "To do it because it is right"], a: 2,
        why: ["Hating it isn't required. It only makes the reason easier to see.", "An order isn't yet a reason of the right kind. You would still have to ask whether you should obey.", "The reason is that it is right. The act itself may look just the same as anyone else's."] },
      { q: "Apply · A stranger has dropped his ticket. Ines thinks that she ought to help, so she runs all the way to the station. She arrives a minute after his train has gone. What would Kant say about her act?", options: ["Its worth is undimmed by the failure", "It would have had worth if she had been in time", "It was worth a little, for the exercise"], a: 0, apply: true, concept: "good-will",
        why: ["She did it because it was right, and did all she could. Missing the train takes nothing away.", "That puts the worth in the result, which is Bentham's place for it, not Kant's.", "She didn't run for the exercise. And any good that came of the run would be one more result."] },
      { q: "Apply · Jonah gives blood because he likes the free biscuits, and says so. Which of these fits Kant's view?", options: ["It is wrong, because he gets something out of it", "It has moral worth, since it helps someone", "It is right, but has no moral worth"], a: 2, apply: true, concept: "duty-and-inclination",
        why: ["Kant doesn't call it wrong. Giving blood is a good thing to do, biscuits or no biscuits.", "Helping makes it a good thing to have done. For Kant, credit depends on the reason.", "The act is in line with duty. But if the biscuits ran out, so might Jonah."] },
      { q: "Apply · Lena loves helping her little brother to read. One evening she is tired and cross, and would much rather not. She had said that she would, so she does. What does that evening show, on Kant's view?", options: ["That she never really enjoyed doing it at all", "That she had more than a feeling to go on", "That it was wrong to enjoy the other evenings"], a: 1, apply: true, concept: "duty-and-inclination",
        why: ["One bad evening says nothing about the others. She may enjoy it again tomorrow.", "The feeling was gone, and she still came. That is the point of Kant's sad helper.", "Kant never says that enjoying it is wrong. Those evenings just don't show us what else was there."] }
    ],
    stories: "Take away your hero's reasons one at a time: the reward, the praise, the person they were trying to impress. If they still walk back into the fire, your reader knows who they are. If they stop, that is a story too.",
    ref: "Kant: only a good will is good in every situation. It does what is right because it is right, and its worth doesn't depend on success. In line with duty is not the same as from duty. Inclination isn't bad. It just can't be relied on.",
    dialogue: { id: "P1.13", title: "Parents talk", start: "a",
      nodes: {
        a: q("ren", "thinking", "The child got the right change. Why should I care what the shopkeeper was thinking?", [
          c("Because he'd cheat if it paid.", ["cheat", "paid", "if it"], "b1", "You told Ren that the reason shows what the shopkeeper would do next time."),
          c("You shouldn't. The change was right.", ["shouldnt", "right", "change was"], "b2", "You said that the right change was all that mattered."),
          c("Because it tells you who he is.", ["who he", "tells", "person"], "b1", "You said that the reason tells you what kind of person he is.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "sceptical", "His brother runs the other shop. He's honest because he adores children. Surely that's better?", [
          c("Kinder. But what about rude children?", ["kinder", "rude", "but"], "c", "You asked what his kindness would do when the feeling ran out."),
          c("Yes. I'd rather have warmth than duty.", ["warmth", "rather", "yes"], "c", "You put warmth above duty.")],
          c("", [], "c", "You compared the two brothers.")),
        b2: q("kurenai", "curious", "Then would you leave him alone with the till, and nobody to talk?", [
          c("No. I see: his reason matters after all.", ["no", "reason", "matters"], "c", "You found that you cared about his reason after all."),
          c("Yes, if there were a camera.", ["camera", "yes"], "c", "You trusted the camera, not the man.")],
          c("", [], "c", "You thought about trusting him with the till.")),
        c: q("kurenai", "thinking", "Two friends come to see you when you are ill. One came because she wanted to. One didn't feel like it, and came all the same. Whose visit means more?", [
          c("The one who wanted to come.", ["wanted", "want"], "e1", "You chose the friend who wanted to come."),
          c("The one who came all the same.", ["all the same", "anyway", "didnt feel"], "e2", "You chose the friend who came without feeling like it."),
          c("I'd like a friend who is both.", ["both", "like a"], "e3", "You wanted a friend with the feeling and the will.")],
          c("", [], "e3", "You weighed the two visits.")),
        e1: end("ren", "pleased", "Same here. Although I'd remember the other one the next time I moved house."),
        e2: end("kurenai", "pleased", "Kant would shake your hand. Just don't tell her that you think she didn't want to come."),
        e3: end("kurenai", "pleased", "I think Kant would let you have her. The feeling brings her most days. The will brings her on the rest.")
      } }
  });
  M.spine();
})();

/* Kurenai OS — data/content/mind-p1a.js
   Mind · Philosophy · P1.U1, Living well: Aristotle: P1.1 to P1.5 (docs/mind-plan.md §2.1, §2.3). AUTHORED and
   original. Five lessons on the six-page contract in F2's shape (js/data/content/mind-f2.js lists the blocks), each
   with its own concepts and their routes.
   Aristotle is quoted only from W. D. Ross's translation of the Nicomachean Ethics (1908), by book and chapter, and
   Plato from Benjamin Jowett's. Later writers are put in our own words and named with their year (invariant 141).
   A philosopher's view is called a view; a study carries its mark; every person and case here is invented.   */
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

  /* ================= P1.1 What is ethics for? (contested: a position) ================= */
  C({ id: "ethics-question", name: "The question of ethics", lesson: "P1.1", gist: "How should I live? It is not the same as asking what is legal, customary or useful.",
    keyPoints: ["Ethics asks how you should live, and what you should do", "What is legal can be wrong, and what is right can be against the law", "What everyone does isn't always what they should do", "What is useful to you can be unfair to someone else"],
    cards: [["What question does ethics ask?", "How should I live, and what should I do? It asks for reasons, not only for rules."],
      ["Name three questions that are easily mistaken for \"Is it right?\"", "Is it legal? Is it what people usually do? Is it useful to me?"],
      ["\"It isn't against the law, so there's nothing wrong with it.\" What is the mistake?", "It answers a different question. Breaking a promise to a friend is usually legal, and can still be wrong."]],
    links: [{ to: "eudaimonia", type: "gets the answer" }, { to: "argument", type: "is settled by" }, { to: "moral-disagreement", type: "leads to" }] });
  C({ id: "moral-disagreement", name: "Moral disagreement", lesson: "P1.1", gist: "People differ about right and wrong: over the facts, over the words, or over what matters most.",
    keyPoints: ["Some moral quarrels are really about the facts", "Some are about what a word such as \"fair\" means", "Some are about which of two good things matters more", "That people disagree doesn't show, by itself, that nobody is right"],
    cards: [["Two people disagree about what is right. Which three things might they really be disagreeing about?", "The facts of the case, the meaning of a word such as \"fair\", or which of two good things matters more."],
      ["Does disagreement about a moral question prove that it has no answer?", "Not by itself. People disagree about history and medicine too. It is a reason to be less sure, and to look at the arguments."],
      ["You and a friend agree on every fact and every word, and still disagree about what to do. What is left?", "What each of you thinks matters more. Now you have to give reasons for that."]],
    links: [{ to: "ethics-question", type: "is about" }, { to: "charity", type: "calls for" }, { to: "credence", type: "should lower" }] });
  R("ethics-question", {
    explain: { q: "Explain to a friend why \"it's legal\" and \"everyone does it\" don't settle whether something is right." } });
  R("moral-disagreement", {
    explain: { q: "Two friends are quarrelling about what is fair. Explain to them how to find out what they really disagree about." },
    apply: [{ q: "Two sisters agree that the family should be kind to their neighbour. One says that a surprise party would delight him. The other says that he hates surprises. What are they disagreeing about?", options: ["Whether kindness really matters at all", "What he would in fact enjoy", "What the word \"kind\" ought to mean"], a: 1,
      why: ["They agree that it does. That is why they are planning something.", "Ask somebody who knows him, and the quarrel is probably over. No argument about values was needed.", "Both mean the same by it: something that is good for him. They differ over what that is."] }] });
  L({ id: "P1.1", n: 1, unit: "P1.U1", title: "What is ethics for?", kind: "contested",
    can: "Tell a question about what is right from its three lookalikes, and take a position on what ethics is for.",
    concepts: ["ethics-question", "moral-disagreement"], main: "ethics-question", sittings: [2],
    prompt: { q: "What is ethics for?", options: ["To help each of us live a good life", "To let us live together without wronging one another", "To find out what is right, whether or not it helps us", "Not much: it is custom with a grand name"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren promised to help his cousin move house on Saturday. On Friday night he gets a ticket to the concert of the year. \"It's not illegal to cancel,\" he says. \"Everybody cancels. And I really want to go.\" Kurenai pours the tea. \"That's three answers,\" she says. \"What was the question?\"" },
        { vote: { q: "What should Ren do?", options: ["Go to the concert: it's only a move", "Keep his promise", "Ask his cousin, and accept the answer", "There's no \"should\" here: it's up to him"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Four questions that look like one" },
        { p: "Each of Ren's answers was true. Not one of them was about what he should do." },
        { table: { head: ["The question", "Who can settle it", "Ren's Saturday"], rows: [["Is it legal?", "The law", "Yes: nobody is arrested for cancelling"], ["Is it what people do?", "Look around you", "Yes: people cancel all the time"], ["Is it useful to me?", "Your own aims", "Yes: he would love the concert"], ["Is it right?", "Reasons, for and against", "Still open: his cousin is counting on him"]] } },
        { list: ["The last question is the one ethics asks.", "At full size it is: how should I live?", "The four answers often agree. When they come apart, you notice that there were four."] },
        { callout: { t: "They do come apart", body: "In 1850 a law in the United States punished people who helped others to escape from slavery. Helping was illegal. Ask whether it was wrong, and you are asking something that the law can't answer for you." } },
        { h: "No small matter" },
        { p: "The question is an old one. In Plato's Republic, Socrates says that what is at stake is \"nothing less than the rule of human life\" (Republic, Book I, trans. Jowett)." },
        { concepts: ["ethics-question", "moral-disagreement"] }
      ] },
      { t: "The case", blocks: [
        { h: "One place, two pupils" },
        { p: "A school has one free place on a trip. Noor and Sam are on the committee, and they can't agree." },
        { list: ["Noor: \"Give it to Ali. His family can't pay, so that's the fair choice.\"", "Sam: \"Give it to Bea. She did all the work for the trip, so that's the fair choice.\""] },
        { p: "It looks like one quarrel. It could be any of three:" },
        { table: { head: ["What they might disagree about", "Here", "What would help"], rows: [["The facts", "Can Ali's family really not pay? Did Bea really do the work?", "Find out"], ["The word", "\"Fair\" as in need, or \"fair\" as in earned", "Say which one you mean"], ["What matters more", "Need or effort, when there is only one place", "Give reasons, and answer theirs"]] } },
        { list: ["Clear up the first two and many quarrels are over.", "The third kind is where ethics really starts work."] },
        { h: "How much do people disagree?" },
        { evidence: { tag: "debated", t: "Some things are praised very widely", body: "Researchers searched the written records of 60 societies for seven kinds of behaviour, such as helping family, returning favours and being brave. Where the records judged one of them, it was called good in 961 of 962 passages. But outsiders wrote many of those records, most societies' records mention only some of the seven, and praising bravery doesn't tell you how much it should count.", src: "Curry, Mullins & Whitehouse 2019" } },
        { evidence: { tag: "debated", t: "But people weigh things differently", body: "322 people in ten societies judged short stories about harm and theft. In some places, doing it by accident made the act much less bad. In a few, it made little or no difference. Nearly everywhere it counted for something. It is one study, and the stories were made up.", src: "Barrett and colleagues 2016" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"It's all just opinion\"" },
        { p: "Here is the best case for saying so:" },
        { list: ["People have argued about right and wrong for thousands of years, and still do.", "No experiment settles it.", "The philosopher J. L. Mackie (1977) thought that moral codes differ because ways of life differ, not because some people see a moral truth that others miss."] },
        { p: "And the best case against:" },
        { list: ["People argue about history and medicine too. That doesn't mean there is nothing to be right about.", "Much of the arguing is about facts or words.", "If it is all taste, then a society that ended slavery didn't get better. It only changed. Most of us think it got better."] },
        { h: "And if it isn't, what is it for?" },
        { table: { head: ["Ethics is for", "The best thing to be said for it", "The hard question"], rows: [["Living a good life", "It gives you a reason to care", "What if wronging someone would suit me?"], ["Living together", "It explains why promises and fairness matter", "Is there nothing to ask when I'm alone?"], ["Finding what is right", "Right doesn't bend to what we want", "Then why should I care about it?"]] } },
        { callout: { t: "How exact an answer?", body: "Aristotle, whom you meet next, warns against asking for the wrong kind. Look for precision, he says, \"just so far as the nature of the subject admits\" (Nicomachean Ethics I.3, trans. Ross). Ethics won't give you a sum. It can still give you better and worse reasons." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which of these is a question for ethics?", options: ["Is there a fine for dropping litter in this park?", "Should I tell my friend what I really think?", "How many people keep the promises they make?"], a: 1,
        why: ["That is a question about the law. You can look it up.", "It asks what you should do, and it needs reasons for and against.", "That is about what people do. You could count, and still not know what they should do."] },
      { q: "Apply · A game lets you quit a match you are losing. No rule forbids it, and most players do it. Your team-mates still need you. What has been shown so far?", options: ["That quitting is allowed, and is common", "That quitting is fine, as no rule is broken", "That quitting is wrong, since others lose"], a: 0, apply: true, concept: "ethics-question",
        why: ["Those answer \"Is it allowed?\" and \"Do people do it?\" Whether you should is still open.", "No rule against it isn't the same as nothing wrong with it.", "That is one reason against it. You would have to weigh it with the others first."] },
      { q: "Apply · Ada says that keeping a lost umbrella is fine: \"It's useful to me, and nobody will know.\" Which reply asks the question she has left out?", options: ["\"Are you sure that nobody saw you take it?\"", "\"Is it a better umbrella than your old one?\"", "\"What do you owe the person who lost it?\""], a: 2, apply: true, concept: "ethics-question",
        why: ["That is about getting caught. It would only change what is safe for her.", "That is about how useful it is, which she has already told you.", "Her reasons were all about herself. This one brings in what is right."] },
      { q: "Apply · Two friends agree that a tired driver is dangerous, and that promises matter. One says, \"Drive to the wedding: you promised.\" The other says, \"Don't: you've barely slept.\" What do they disagree about?", options: ["Whether tired drivers have more accidents", "Which of two things matters more here", "What the word \"promise\" really means"], a: 1, apply: true, concept: "moral-disagreement",
        why: ["They agree about that. No fact is in dispute.", "Both care about both. They differ over which should win, and now each owes the other a reason.", "They use the word in the same way. A dictionary won't help them."] },
      { q: "\"People have never agreed about right and wrong, so there is no right or wrong.\" What is the weak point?", options: ["It assumes that disagreement leaves nobody right", "It is false that people disagree about right and wrong", "It attacks the people, and not what they say"], a: 0,
        why: ["That is its hidden premise. People disagreed about the causes of illness, and some of them were wrong.", "They plainly do. The first half is the strong half of the argument.", "It doesn't mention what they are like, so it isn't an ad hominem."] }
    ],
    stories: "Give your character three true excuses: it's legal, everyone does it, it would help. Let nobody argue with any of them. Then let somebody ask what the question was.",
    ref: "Ethics asks: how should I live? Legal, usual and useful are other questions. When people disagree, find out what about: the facts, the word, or what matters more. Disagreement alone doesn't show that nobody is right.",
    dialogue: { id: "P1.1", title: "Three answers and a concert", start: "a",
      nodes: {
        a: q("ren", "serious", "I've checked. It's legal, everybody does it, and I'd have a wonderful night. What's left to ask?", [
          c("Whether it's right.", ["right", "wrong", "whether"], "b1", "You told Ren that he had left out whether it was right."),
          c("What your cousin would say.", ["cousin", "say", "feel"], "b1", "You brought Ren's cousin into it."),
          c("Nothing. Enjoy the concert.", ["nothing", "enjoy", "concert"], "b2", "You told Ren that there was nothing left to ask.")],
          c("", [], "b1", "You gave Ren a question of your own.")),
        b1: q("ren", "sceptical", "But who decides what's right? You'd say one thing, my cousin another. Isn't that just opinion?", [
          c("Some opinions have better reasons.", ["better", "reason", "some"], "c", "You said that some opinions have better reasons behind them."),
          c("Yes. In the end it's opinion.", ["yes", "opinion", "end"], "c", "You agreed that in the end it is opinion."),
          c("Do you two really disagree?", ["disagree", "really", "do you"], "c", "You asked whether the two of them really disagreed.")],
          c("", [], "c", "You told Ren who you thought decides.")),
        b2: q("kurenai", "curious", "Then turn it round. You're moving house, and on Friday night your helper cancels for a concert. Have you been wronged, or only unlucky?", [
          c("Wronged. He promised me.", ["wronged", "promised", "promise"], "c", "On the other side of the promise, you felt wronged."),
          c("Unlucky. These things happen.", ["unlucky", "happen", "things"], "c", "Even on the other side of the promise, you called it bad luck.")],
          c("", [], "c", "You looked at it from the cousin's side.")),
        c: q("kurenai", "thinking", "So why ask at all? Suppose Ren gets it right. Who is that good for?", [
          c("Ren. He becomes someone to rely on.", ["ren", "becomes", "rely", "himself"], "e1", "You thought that getting it right is good for Ren himself."),
          c("His cousin, and everyone who trusts promises.", ["cousin", "everyone", "trust"], "e2", "You thought it is good for the people who have to live with Ren."),
          c("It needn't be good for anyone.", ["neednt", "anyone", "need not"], "e3", "You thought that right is right, whoever it helps.")],
          c("", [], "e1", "You said who you thought it was good for.")),
        e1: end("kurenai", "pleased", "Then you are close to Aristotle. He would ask what sort of person Ren is turning into. Take that into your position."),
        e2: end("kurenai", "pleased", "Then ethics is what lets us count on one another. Ask yourself what it would say to somebody who lives alone."),
        e3: end("ren", "thinking", "So it could be right and do nobody any good? Then you'll have to tell me why I'd bother. Put that in your position.")
      } }
  });
  M.spine();
})();

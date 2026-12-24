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
      ["Does disagreement about a moral question prove that it has no answer?", "Not by itself. People disagree about history and medicine too. It may be a reason to be less sure, and to look at the arguments."],
      ["You and a friend agree on every fact and every word, and still disagree about what to do. What is left?", "What each of you thinks matters more. Now you have to give reasons for that."]],
    links: [{ to: "ethics-question", type: "is about" }, { to: "charity", type: "calls for" }, { to: "credence", type: "can lower" }] });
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
        { evidence: { tag: "debated", t: "But people weigh things differently", body: "322 people in ten societies judged short stories about harm and theft. In some places, doing it by accident made the act much less bad. In two, it made little or no difference overall. Reasons such as self-defence counted everywhere. It is one study, and the stories were made up.", src: "Barrett and colleagues 2016" } }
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

  /* ================= P1.2 Eudaimonia ================= */
  C({ id: "eudaimonia", name: "Eudaimonia", lesson: "P1.2", gist: "Living and doing well over a whole life. It is a way of living, not a mood.",
    keyPoints: ["Eudaimonia means living well, or flourishing", "It is something you do, not only something you feel", "It is judged over a whole life, not over one day", "You can be mistaken about whether you have it"],
    cards: [["What does Aristotle mean by eudaimonia?", "Living well and doing well over a whole life. It is often translated \"happiness\" or \"flourishing\"."],
      ["Feeling happy and eudaimonia: what is the difference?", "Feeling happy is a state of mind that comes and goes. Eudaimonia is how well you are living, over a whole life.", "distinction"],
      ["Why does Aristotle say that one swallow doesn't make a summer?", "One good day doesn't make a good life. Eudaimonia has to be judged over a complete life."],
      ["Does Aristotle think that being good is all you need for eudaimonia?", "No. You also need some things that luck can take away, such as friends, health and enough to live on."]],
    links: [{ to: "final-end", type: "is Aristotle's" }, { to: "virtue", type: "is lived through" }, { to: "life-satisfaction", type: "is not the same as" }] });
  C({ id: "final-end", name: "Final end", lesson: "P1.2", gist: "What you want for itself, and never only as a way to something else.",
    keyPoints: ["Most things are wanted for the sake of something else", "If every want pointed to another, wanting would have no point", "A final end is wanted for itself, and never as a way to more", "Aristotle says that only eudaimonia fits"],
    cards: [["What is a final end?", "Something wanted for itself, and never for the sake of anything further."],
      ["Why can't money be the final end, according to Aristotle?", "Money is only useful for getting something else. Whatever you would spend it on matters more."],
      ["Friendship is good in itself, and it also helps you to live well. Is it a final end in Aristotle's strictest sense?", "No. It is wanted for itself, but also as part of living well. The most final end is wanted only for itself."],
      ["Every chain of \"what for?\" stops somewhere. Does it follow that they all stop at the same place?", "No. Different chains could stop at different ends. A single final end needs an argument of its own."]],
    links: [{ to: "eudaimonia", type: "is filled by" }, { to: "ethics-question", type: "gives a shape to" }, { to: "validity", type: "is tested by" }] });
  R("eudaimonia", {
    evaluate: judge("Mr Hale has a small flat, a dull job and a good temper. He watches television every evening and wants nothing else. \"I'm perfectly happy,\" he says. His sister says, \"You're comfortable. You used to paint, and you used to have friends. That isn't the same as living well.\"",
      "Could his sister be right, if he feels happy?",
      "Takes a side, and separates how he feels from how his life is going",
      "Gives the best point for the other side",
      "Names something you would want to know about his life that could change your mind") });
  R("final-end", {
    explain: { q: "Explain to a friend why \"to earn money\" can't be the last answer to \"What is it all for?\"" },
    evaluate: judge("\"I don't have one big aim,\" says Imani. \"I want to be a good sister, I want to play the cello well, and I want to understand the stars. None of them is for the sake of the others, or for anything else.\" Her teacher says, \"Then there is one thing behind them all: you want to live well.\"",
      "Does Imani have a single final end?",
      "Takes a side, and says whether \"living well\" is a further aim or only a name for her three",
      "Gives the best point for the other side",
      "Says what would have to be different about Imani, or her aims, for your answer to change") });
  L({ id: "P1.2", n: 2, unit: "P1.U1", title: "Eudaimonia: flourishing, not feeling good", kind: "explain",
    can: "Say what Aristotle means by a good life, and why pleasure, honour and money are not the whole of it.",
    concepts: ["eudaimonia", "final-end"], main: "eudaimonia", sittings: [2],
    prompt: { q: "Explain to a friend what Aristotle means by eudaimonia, and why it isn't the same as feeling happy." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren's favourite game is about looking after a tiny village. He holds up the screen. One villager has sat in a locked room for a year, being fed cake. Over her head floats a big green face. \"Mood: one hundred per cent,\" Ren says proudly. \"Best life in the village.\" Kurenai looks at the locked door. \"Is it?\"" },
        { vote: { q: "The villager feels wonderful all day, every day. Is she living well?", options: ["Yes: feeling good is what counts", "No: she isn't doing anything", "Better than most, but something is missing"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "A word that English doesn't quite have" },
        { p: "Aristotle taught in Athens more than 2,300 years ago. He noticed that almost everybody gives the thing we want most the same name: eudaimonia. They mean by it \"living well and doing well\" (Nicomachean Ethics I.4, trans. Ross)." },
        { p: "It is usually translated \"happiness\". That can mislead you, so many people now say \"flourishing\"." },
        { table: { head: ["", "Feeling happy", "Eudaimonia"], rows: [["What is it?", "A state of mind", "A way of living"], ["How long does it take?", "It can last a minute", "It takes a whole life"], ["Who can tell?", "You usually know at once", "You can be wrong about it"], ["Can you have it asleep?", "Perhaps, in a good dream", "No: it is something you do"]] } },
        { h: "What for?" },
        { p: "Ask Ren why he gets up on a Monday, and keep asking." },
        { list: ["\"I get up to catch the bus.\" What for?", "\"To get to school.\" What for?", "\"To learn to draw properly.\" What for?", "\"To make a comic that is really good.\" What for?", "\"Because that's a good way to live.\" What for? …"] },
        { p: "The last question sounds odd. You don't want to live well in order to get something else. That is a final end: wanted for itself, and never only as a way to more." },
        { callout: { t: "Why it has to stop", body: "If each thing were wanted only for the sake of the next, and the list never ended, there would be no point in wanting any of it. Aristotle says so near the start of his book (I.2)." } },
        { concepts: ["eudaimonia", "final-end"] }
      ] },
      { t: "The case", blocks: [
        { h: "Three popular answers" },
        { p: "Everyone wants to live well. People differ over what it is. Aristotle tests the favourites (I.5)." },
        { table: { head: ["The answer", "What is right about it", "Where it falls short, he says"], rows: [["Pleasure", "A good life does have pleasure in it", "Animals enjoy themselves too. A life of nothing else leaves out what people can do"], ["Honour", "We want to be admired for being good", "It depends on whoever is doing the admiring, not on you"], ["Money", "You need some of it", "It is \"merely useful and for the sake of something else\""]] } },
        { list: ["Notice the test in the last row. Money isn't bad. It just can't be where the questions stop.", "Honour fails in a more interesting way. We want it from people who know us, for something good in us. So the something good matters more."] },
        { h: "So what is it?" },
        { p: "Something you do. Aristotle thinks of the Olympic Games. The crown doesn't go to the most beautiful or the strongest person in the crowd, but to \"those who compete\" (I.8). In the same way, being able to live well isn't enough. You have to be doing it." },
        { list: ["It isn't a grim duty. People who love doing good things enjoy them: \"Their life is also in itself pleasant\" (I.8).", "It takes time: \"one swallow does not make a summer, nor does one day\" (I.7)."] },
        { p: "What exactly do you have to be doing? That is the next lesson, and it is where his argument gets risky." }
      ] },
      { t: "The pushback", blocks: [
        { h: "Does everything have to lead to one end?" },
        { p: "Look closely at the chain. It shows that each \"what for?\" stops somewhere. It doesn't show that they all stop at the same place." },
        { list: ["Every road ends somewhere. It doesn't follow that all roads end in one town.", "One reply: living well isn't a separate prize at the end. It is the whole made up of the things you want for themselves, fitted together.", "Readers of Aristotle still disagree about whether he meant that, or one best activity above the rest (Ackrill 1974 defends the first)."] },
        { h: "\"Who are you to tell me I'm not happy?\"" },
        { p: "Someone feels content, and a philosopher says that she isn't flourishing. That can sound rude, and it can be used to boss people about." },
        { list: ["For Aristotle: we do say it about people we love. \"You've stopped seeing anyone. You're not doing well.\" We could be right even if they feel fine.", "Against him: nobody knows a life better than the person living it. Being able to be wrong isn't the same as somebody else knowing better."] },
        { h: "What about bad luck?" },
        { p: "Aristotle doesn't pretend that goodness is enough. It is \"impossible, or not easy, to do noble acts without the proper equipment\" (I.8): friends, health, something to live on. A great run of disasters can take eudaimonia away even from a good person, though he thinks that it can't make them wretched (I.10). The Stoics, a later school, thought that this gave luck far too much." },
        { callout: { t: "Is that a weakness?", body: "It means that a good life isn't all in your hands. You could call that a hole in the theory. You could also call it honest." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which of these is closest to eudaimonia?", options: ["A warm feeling after a really good meal", "Getting more of what you want than others do", "A life that is going well, and lived well"], a: 2,
        why: ["That is a pleasant feeling. It could be over by bedtime.", "Aristotle isn't comparing you with anyone, and some wants aren't worth having.", "It covers the whole of a life, and what you do with it."] },
      { q: "Apply · Tia wins a prize on Tuesday and is delighted all day. Her friend says, \"There: eudaimonia!\" What would Aristotle say?", options: ["A good day isn't yet a good life", "Prizes have no place in a good life", "He would agree, since she feels so happy"], a: 0, apply: true, concept: "eudaimonia",
        why: ["One swallow doesn't make a summer. It might be part of a life that is going well.", "He never says that. Honour is a fine thing to have. It just isn't the whole of it.", "He is asking how she is living, not how she feels today."] },
      { q: "Apply · Omar could be a wonderful friend. He is kind and funny, and he knows it. But he never calls anybody. What would Aristotle say about him?", options: ["He is living well, as he has what it takes", "He isn't living well until he uses it", "He is living well so long as he is content"], a: 1, apply: true, concept: "eudaimonia",
        why: ["At the Games, the crown goes to those who compete, not to those who could have.", "Eudaimonia is an activity. A gift for friendship that is never used isn't friendship.", "Being content is a feeling. It doesn't tell you what he is doing with his life."] },
      { q: "Apply · Ana is saving up. What for? \"A bike.\" What for? \"To ride with my friends.\" What for? \"Nothing. I just love riding with them.\" Where does her chain reach something wanted for itself?", options: ["Riding with them", "Having her savings", "Owning a new bike"], a: 0, apply: true, concept: "final-end",
        why: ["That is where the questions stop. Aristotle would add that she also wants it as part of living well, which is the most final end of all.", "Saving comes first in the chain, and is only wanted for what comes after it.", "The bike is a step on the way. Without the friends, it would lose its point."] },
      { q: "Apply · \"Every student wants something for its own sake. So there must be one thing that every student wants for its own sake.\" What is wrong?", options: ["It forgets that most students want money", "Nothing: the second follows from the first", "They may each want a different thing"], a: 2, apply: true, concept: "final-end",
        why: ["Money is wanted for what it buys, so it wouldn't help either way.", "Try it with birthdays. Every student has one, but there isn't one that they all share.", "One each doesn't give you one for all. Aristotle needs more than the chain to get a single end."] }
    ],
    stories: "Give someone everything on their list, and let them feel fine. Then let an old friend visit for one afternoon and notice what they have stopped doing. Nobody has to be unhappy for the reader to be worried.",
    ref: "Eudaimonia: living and doing well over a whole life. It is an activity, not a mood. Final end: wanted for itself, never as a way to more. Pleasure, honour and money fall short, and luck still matters.",
    dialogue: { id: "P1.2", title: "The happiest villager", start: "a",
      nodes: {
        a: q("ren", "amused", "Look at that face. A hundred per cent, for a whole year! If that isn't the good life, what is she missing?", [
          c("She never does anything.", ["never", "does", "doing", "anything"], "b1", "You said that the villager was missing something to do."),
          c("Nothing. She feels wonderful.", ["nothing", "wonderful", "feels"], "b2", "You said that feeling wonderful was enough."),
          c("She can't leave the room.", ["leave", "room", "locked", "free"], "b1", "You said that the villager was missing her freedom.")],
          c("", [], "b1", "You told Ren what you thought was missing.")),
        b1: q("ren", "sceptical", "But SHE doesn't mind! If she doesn't miss it, how can it be missing?", [
          c("You can lack a thing and not know it.", ["lack", "know", "without"], "c", "You said that you can lack something without knowing it."),
          c("Then maybe it isn't missing.", ["maybe", "isnt", "then"], "c", "You wondered whether it was missing at all.")],
          c("", [], "c", "You answered for the villager.")),
        b2: q("kurenai", "curious", "Then I'll offer you her place. Cake, a locked door and a green face, for life. You'd never want to come out. Will you take it?", [
          c("No. I'd be giving up too much.", ["giving", "much", "no"], "c", "But you wouldn't take her place yourself."),
          c("Yes. I'd be happy, after all.", ["yes", "happy", "after"], "c", "And you would have taken her place.")],
          c("", [], "c", "You thought about taking her place.")),
        c: q("kurenai", "thinking", "Say you could watch one day of a stranger's life, to find out whether they were living well. What would you look at?", [
          c("What they do, and who with.", ["do", "who", "friends"], "e1", "To judge a life, you would look at what somebody does."),
          c("Whether they smile.", ["smile", "laugh", "face", "whether"], "e2", "To judge a life, you would look for a smile."),
          c("One day wouldn't be enough.", ["enough", "one day", "longer"], "e3", "You wouldn't judge a life by a single day.")],
          c("", [], "e1", "You had your own way of telling.")),
        e1: end("kurenai", "pleased", "So would Aristotle. Next he has to say which doings make a life a good one, and he thinks he can work it out from what we are."),
        e2: end("ren", "conceding", "That's what I did, and I got a villager in a locked room. A smile tells you something. I'm just not sure it's the thing we wanted to know."),
        e3: end("kurenai", "pleased", "Then you already agree with him about the swallow. One warm day tells you very little about the summer.")
      } }
  });

  /* ================= P1.3 The function argument (contested: a position) ================= */
  C({ id: "function-argument", name: "The function argument", lesson: "P1.3", gist: "Aristotle's case that a good human life is the life of reason, lived well.",
    keyPoints: ["For a thing with a function, being good means doing it well", "Aristotle says that human beings have a function too", "He looks for what is special to us, and finds living by reason", "So the human good is living by reason, and doing it well"],
    cards: [["A knife cuts. What makes it a good knife, and how does Aristotle use that idea?", "Cutting well. He says that human beings also have a function, so a good human life is one that does it well."],
      ["What does Aristotle say is the human function?", "Living by reason: thinking things through, and letting reason guide what we feel and do."],
      ["Why doesn't Aristotle choose growing, or seeing and hearing, as the human function?", "Plants grow, and animals see and hear. He is looking for what is special to human beings."],
      ["Does \"function\" have to mean that somebody made us for a purpose?", "Not on many readings. It can mean the activity that is characteristic of a kind of living thing."]],
    links: [{ to: "eudaimonia", type: "says what is in" }, { to: "virtue", type: "leads to" }, { to: "is-ought-gap", type: "has to cross" }, { to: "standard-form", type: "is clearer in" }] });
  C({ id: "is-ought-gap", name: "The is-ought gap", lesson: "P1.3", gist: "Facts about how things are don't, by themselves, tell you how they ought to be.",
    keyPoints: ["Some claims say how things are, and others how they ought to be", "Facts alone don't seem to give you an \"ought\"", "You also need a premise about what is good or right", "That premise is often left unsaid"],
    cards: [["What is the is-ought gap?", "The step from how things are to how they ought to be. Facts alone don't seem to take you across."],
      ["\"People have always eaten meat, so we ought to.\" What is the hidden premise?", "That we ought to do what people have always done. Said out loud, it needs defending."],
      ["Who drew attention to the step from \"is\" to \"ought\"?", "David Hume, in 1740. He asked for a reason whenever a writer moves from one to the other."]],
    links: [{ to: "hidden-premise", type: "is often a" }, { to: "function-argument", type: "is a problem for" }, { to: "facts-and-values", type: "is the root of" }] });
  R("function-argument", {
    explain: { q: "Explain Aristotle's function argument to a friend, starting from what makes a knife a good knife." } });
  R("is-ought-gap", {
    explain: { q: "A friend says, \"It's natural, so it must be right.\" Explain what is missing between the two halves." },
    apply: [{ q: "\"This medicine lowers a fever, so you ought to take it.\" Which added premise would do most to bridge the gap?", options: ["Your fever ought to come down", "Most people with a fever take it", "It has been sold for many years"], a: 0,
      why: ["Now there is an \"ought\" among the premises, so there can be one in the conclusion. It also has to be true.", "That is one more fact. It still doesn't say what you ought to do.", "Another fact, about the past. You could accept it and still ask whether to take it."] }] });
  L({ id: "P1.3", n: 3, unit: "P1.U1", title: "The function argument", kind: "contested",
    can: "Lay out Aristotle's boldest argument step by step, find its weakest joint, and say whether it holds.",
    concepts: ["function-argument", "is-ought-gap"], main: "function-argument", sittings: [2],
    prompt: { q: "Can what we are tell us how we ought to live?", options: ["Yes: a good life is what suits our kind", "Partly: it rules some lives out, no more", "No: facts can't tell us what is good", "No: there's no one way that people are"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren has found a strange metal tool in a box at the flea market. \"It's a good one,\" says the seller. Ren turns it over. \"A good what?\" The seller shrugs. \"No idea. But it's a very good one.\" On the way home Ren can't stop laughing. Kurenai has gone quiet. \"People say it about people, too,\" she says." },
        { vote: { q: "You can't say whether a tool is a good one until you know what it's for. Is it the same with people?", options: ["Yes: \"good person\" needs a \"for\" too", "No: people aren't for anything", "There may be some other way to tell"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Good at what?" },
        { p: "Some words carry their own test." },
        { table: { head: ["", "What it does", "So a good one"], rows: [["A knife", "Cuts", "Cuts well"], ["An eye", "Sees", "Sees well"], ["A harpist", "Plays the harp", "Plays it well"], ["A human being", "?", "?"]] } },
        { p: "Aristotle wants to fill in the last row. If he can, he will know what living well is, and not only what it is called." },
        { p: "\"Have the carpenter, then, and the tanner certain functions or activities, and has man none?\" he asks (Nicomachean Ethics I.7, trans. Ross). Even an eye has one, and a hand." },
        { h: "What only we do" },
        { list: ["Growing and feeding? Plants do that too.", "Seeing, hearing, feeling pain? Animals do that too.", "Living by reason: thinking about what to do, and letting that guide you. That, he says, is ours."] },
        { callout: { t: "\"Reason\" is wider than it sounds", body: "He doesn't mean doing puzzles all day. Keeping your temper because you see that you should is living by reason. So is choosing a kind word, or planning a meal for a friend." } },
        { p: "So a good human life is a life guided by reason, and guided well. What does it take to do that well? The virtues, he says. They come next." },
        { concepts: ["function-argument", "is-ought-gap"] }
      ] },
      { t: "The case", blocks: [
        { h: "The argument, written out" },
        { std: { premises: ["For anything that has a function, its good lies in doing that well.", "Human beings have a function.", "That function is what is special to us: living by reason."], conclusion: "The human good lies in living by reason, and doing it well." } },
        { p: "If you accept every premise, the conclusion follows. So if you don't like it, you have to say which premise is false. Try each one." },
        { table: { head: ["Premise", "You might say", "He might reply"], rows: [["P1", "Fine for knives. But is what makes a knife good also good FOR the knife?", "For a living thing, the two go together. An eye that sees well serves the animal it belongs to"], ["P2", "Nobody made us for a job", "He doesn't say that anybody did. An eye has something it does, and so do we"], ["P3", "Plenty is special to us: jokes, cooking, forging banknotes", "Reason isn't one trick among many. It shapes all of those, for better or worse"]] } },
        { h: "The gap" },
        { p: "There is a deeper worry, and it covers far more than Aristotle. Compare:" },
        { list: ["We ARE creatures who can reason.", "We OUGHT to live by reason."] },
        { p: "The first says how things are. The second says how they should be. In 1740, in A Treatise of Human Nature, the Scottish philosopher David Hume complained that writers slip from one to the other without noticing, and asked them to explain how they had got there." },
        { std: { premises: ["Human beings are the animals that reason."], hidden: "Animals ought to do what is special to their kind.", conclusion: "Human beings ought to live by reason." } },
        { list: ["Said out loud, the hidden premise needs an argument of its own.", "This is the is-ought gap. Many philosophers since have taken Hume to mean that no pile of facts can ever give you an \"ought\". Whether he meant quite that is still disputed."] }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case against Aristotle" },
        { list: ["We are also the only animals that forge banknotes. If being special to us were enough, that would be part of a good life.", "A bad person can reason brilliantly. Reasoning well and living well can come apart.", "\"Special to us\" may only show that we are odd, not what is good for us.", "Is reason only ours? Some other animals make tools and solve problems.", "People are very different. Why should one shape of life suit them all?"] },
        { h: "The best case for him" },
        { list: ["We already cross the gap with living things. An oak with weak, shallow roots is a poor oak. That is a fact about oaks, and also a judgement.", "Philippa Foot (2001) argued that calling a person unkind or unfair is a judgement of the same sort. We need one another, so a person with no kindness lacks something that a human life needs.", "He isn't collecting odd skills. He asks what runs through everything we do. We don't only want things. We ask whether we should want them.", "Being clever at doing harm isn't reasoning well, he would say. It gets the most important thing wrong: what is worth doing."] },
        { callout: { t: "Notice what is left open", body: "Even if the argument works, it is very general. It says \"live by reason, and do it well\". It doesn't yet say whether that means being brave, or fair, or kind. Even some of his admirers think that he has to bring those in from somewhere else." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Why does Aristotle bring in the carpenter, the eye and the hand?", options: ["To show that people were made by a craftsman", "To suggest that human beings have a function too", "To show that skilled work is the best kind of life"], a: 1,
        why: ["He doesn't rest anything on a maker. An eye has a function, and he doesn't ask who made it.", "If its parts have functions, and so do people in their trades, it would be odd if a human being had none.", "He isn't ranking jobs. He uses them to get at what \"good\" means for a thing that does something."] },
      { q: "Apply · A pupil says, \"Only humans cook. So the human good must be to cook well.\" Which reply keeps closest to Aristotle?", options: ["\"No, since some other animals may cook as well.\"", "\"No, as cooking is much too easy to be the good.\"", "\"Cooking is one thing that reason lets us do.\""], a: 2, apply: true, concept: "function-argument",
        why: ["Even if none does, the argument would still be a bad one. This misses his point.", "He never says that the human good has to be difficult.", "He looks for what runs through everything we do. Cooking is one place where it shows."] },
      { q: "Apply · \"A guide dog's work is to lead someone safely, so a good guide dog leads safely. Now, what is a good neighbour?\" What must you know first, on this way of thinking?", options: ["What neighbours do for one another", "How many people like that neighbour", "Whether neighbours are ever paid"], a: 0, apply: true, concept: "function-argument",
        why: ["Know what the role involves, and you know what doing it well would be.", "Being liked might be a clue. The dog isn't good because it is popular, though.", "The dog isn't paid either. The question is what doing it well consists of."] },
      { q: "Apply · \"Teenagers' body clocks run later than adults'. So schools ought to start later.\" What does the step need?", options: ["More facts about how body clocks work", "A claim about what schools should value", "Nothing: the fact already settles the matter"], a: 1, apply: true, concept: "is-ought-gap",
        why: ["Facts help, but you could have all of them and still not have an \"ought\".", "For instance, that schools should suit how pupils learn best. It is easy to accept, but it has to be there.", "Somebody could accept the fact and still say that buses, or parents' work, matter more."] },
      { q: "Apply · Which of these steps goes from an \"is\" to an \"ought\" with nothing in between?", options: ["\"Lying hurts people, and we ought not to hurt people, so we ought not to lie.\"", "\"It has rained every day this week, so it will probably rain again tomorrow.\"", "\"Big brothers have always been in charge, so they ought to be.\""], a: 2, apply: true, concept: "is-ought-gap",
        why: ["There is an \"ought\" in the second premise, so the conclusion hasn't come from nowhere.", "This goes from what has been to what will be. There is no \"ought\" in it at all.", "It starts with how things have been and ends with how they should be. The bridge is missing."] }
    ],
    stories: "Build a character who was made for one thing: a robot, an heir, a chosen one. Let them do it perfectly. Then let them ask whether being good at what you are for is the same as living well.",
    ref: "The function argument: a good knife cuts well; what is special to us is living by reason; so the human good is doing that well. The is-ought gap: facts alone don't give you an \"ought\". Look for the hidden premise.",
    dialogue: { id: "P1.3", title: "A very good one", start: "a",
      nodes: {
        a: q("ren", "amused", "I've looked it up. The tool is for taking the stones out of cherries. And it's useless! So was the seller wrong to call it a good one?", [
          c("Yes. It does its job badly.", ["job", "badly", "useless", "yes"], "b1", "You judged the tool by how well it does its job."),
          c("It might be good for something else.", ["else", "something", "might"], "b2", "You thought that the tool might be good for something else."),
          c("It depends what you want it for.", ["depends", "want"], "b2", "You said it depends what you want the tool for.")],
          c("", [], "b1", "You gave your own verdict on the tool.")),
        b1: q("kurenai", "curious", "Because you know what it's for. Now take Ren. What would you need to know, to call him a good human being?", [
          c("What human beings are like.", ["like", "beings", "human", "kind"], "c", "To judge a person, you would start from what human beings are like."),
          c("How he treats people.", ["treats", "treat", "people"], "c", "To judge a person, you would look at how he treats people."),
          c("That's different. He isn't a tool.", ["different", "tool", "isnt"], "c", "You said that a person isn't like a tool.")],
          c("", [], "c", "You said what you would need to know about Ren.")),
        b2: q("ren", "thinking", "So a thing isn't good or bad until somebody wants something from it. Is that true of me too? I'm only good if I'm useful to someone?", [
          c("No. People aren't for using.", ["using", "arent", "no"], "c", "You said that people aren't there to be used."),
          c("In a way. Others need you.", ["others", "need", "way"], "c", "You said that being good has to do with what others need.")],
          c("", [], "c", "You asked whether a person has to be useful.")),
        c: q("kurenai", "thinking", "Aristotle says we're the animal that reasons, so that is what we should do well. Where would you push him?", [
          c("\"Is\" doesn't give you \"should\".", ["is", "should", "ought", "gap"], "e1", "You pushed Aristotle on the step from \"is\" to \"should\"."),
          c("Why only reason? We also love and play.", ["love", "play", "only", "reason"], "e2", "You asked why reason should be the only thing that counts."),
          c("I wouldn't. I think he's right.", ["right", "wouldnt", "agree"], "e3", "You thought that Aristotle was right.")],
          c("", [], "e1", "You found your own place to push him.")),
        e1: end("kurenai", "pleased", "That is the joint most people press. He would ask you about the oak: is \"poor roots\" a fact, or a judgement? Have an answer ready."),
        e2: end("ren", "pleased", "Thank you! Though I suppose I do think about who I love. And I cheat at games in very clever ways. Maybe it does get in everywhere."),
        e3: end("kurenai", "curious", "Then your work is to defend him. Start with the forged banknotes: only we make them. Why isn't that part of living well?")
      } }
  });

  /* ================= P1.4 Virtue as a trained character ================= */
  C({ id: "virtue", name: "Virtue", lesson: "P1.4", gist: "A settled excellence of character: feeling, choosing and acting well, and not by accident.",
    keyPoints: ["A virtue is a settled state of character, not a single act or a mood", "It covers what you feel and why you act, as well as what you do", "You know what you are doing, and choose it for its own sake", "Nobody is born with it: it is trained"],
    cards: [["What is a virtue, for Aristotle?", "A settled state of character that makes you feel, choose and act well: courage, fairness and generosity, for example."],
      ["Two people give the same amount to charity. Why might only one of them be generous?", "One gives gladly, for the sake of giving. The other wants to be seen. The act is the same, and the character isn't."],
      ["Which three things must be true of you, for a fair act to come from the virtue of fairness?", "You know what you are doing. You choose it for its own sake. It comes from a settled character."],
      ["You do the right thing, but have to fight yourself all the way. Would Aristotle say that you have the virtue?", "Not yet. You have self-control, which is good. With the virtue, your feelings would be on the same side."]],
    links: [{ to: "habituation", type: "is made by" }, { to: "eudaimonia", type: "is lived in" }, { to: "golden-mean", type: "lies in" }, { to: "phronesis", type: "needs" }] });
  C({ id: "habituation", name: "Habituation", lesson: "P1.4", gist: "Becoming good by doing good things, until you do them readily and gladly.",
    keyPoints: ["You get a virtue by practising it, as you learn an instrument", "Bad habits are made in the same way as good ones", "Practice trains what you enjoy, not only what you do", "At first you copy or are told, and later you see the point for yourself"],
    cards: [["How do you become brave, according to Aristotle?", "By doing brave things, as you learn the harp by playing it. For him, a virtue is got by practice, like a skill."],
      ["How can you do fair things before you are fair?", "In the way that a beginner writes a correct sentence with help. The act is right, but it doesn't yet come from you."],
      ["How is habituation different from drill?", "Drill only repeats a movement. Habituation also trains what you notice, what you enjoy and why you choose it."]],
    links: [{ to: "virtue", type: "makes" }, { to: "deliberate-practice", type: "is a cousin of" }, { to: "akrasia", type: "works against" }] });
  R("virtue", {
    evaluate: judge("Edie can't stand her neighbour. He is ill, so every evening she takes him some soup. She dreads it, and she never lets it show. Her brother Max likes everyone. He would take the soup with a smile, if he remembered. He usually forgets.",
      "Which of the two is closer to having the virtue of kindness?",
      "Picks one, and says what counts for more: the feeling, the choice, or doing it every time",
      "Gives the best point for the other one",
      "Says what change in Edie, in Max or in the case would alter your answer") });
  R("habituation", {
    explain: { q: "A friend says, \"I'm just not a patient person.\" Explain how Aristotle thinks that somebody becomes one." },
    evaluate: judge("A school wants its pupils to become generous. It makes a rule: everyone must do ten hours of helping each term, and have a form signed. A teacher objects: \"You'll teach them to collect signatures.\"",
      "Will the rule help to make the pupils generous?",
      "Takes a side, and says what the rule trains: the act, the reason for it, or both",
      "Gives the best point for the other side",
      "Names a change to the rule, or a kind of pupil, that would alter your answer") });
  L({ id: "P1.4", n: 4, unit: "P1.U1", title: "Virtue as a trained character", kind: "explain",
    can: "Say what makes a person brave or fair, beyond doing one brave or fair thing, and how they get that way.",
    concepts: ["virtue", "habituation"], main: "virtue", sittings: [2],
    prompt: { q: "Explain to a friend why doing one brave thing doesn't make you a brave person, and what would." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Three people each find a wallet on the same train on different days. All three hand it in. The first saw the camera. The second wanted the money badly, argued with himself for four stops, and gave it up. The third never thought of keeping it. She worked out whom to give it to, and was pleased all day. \"Same act,\" says Ren. \"Same marks.\"" },
        { vote: { q: "Who is the most honest of the three?", options: ["The second: it cost him the most", "The third: it came easily", "All the same: each wallet was returned", "You can't tell from one wallet"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Not what you did, but how you are" },
        { p: "A virtue is a settled excellence of character: courage, fairness, generosity, a good temper. One act doesn't prove that you have it. Aristotle asks for three things more (Nicomachean Ethics II.4)." },
        { table: { head: ["You have to", "So this isn't enough"], rows: [["Know what you are doing", "You gave him the right change by mistake"], ["Choose it, and for its own sake", "You gave him the right change because the boss was watching"], ["Do it from \"a firm and unchangeable character\"", "You gave him the right change today, but tomorrow who knows"]] } },
        { h: "What you enjoy gives you away" },
        { p: "Look at the wallets again." },
        { table: { head: ["", "Does it", "Wants to", "Aristotle's verdict"], rows: [["The first", "Yes, for fear of the camera", "No", "Not honesty at all"], ["The second", "Yes, after a fight", "Half of him", "Self-control: good, but not yet the virtue"], ["The third", "Yes, gladly", "Yes", "This is what the virtue looks like"]] } },
        { p: "He says that what we enjoy, and what pains us, are the sign of our character (II.3). The brave person feels fear too. But she isn't miserable about standing firm." },
        { h: "Where it comes from" },
        { list: ["Not from birth. You can throw a stone up ten thousand times, he says, and it will never learn to rise (II.1). People do learn.", "Not from being told. That helps with geometry. It won't make you patient.", "From doing it: \"we become just by doing just acts, temperate by doing temperate acts, brave by doing brave acts\" (II.1, trans. Ross)."] },
        { p: "That is habituation. \"Temperate\" means able to enjoy things without being ruled by them." },
        { concepts: ["virtue", "habituation"] }
      ] },
      { t: "The case", blocks: [
        { h: "Learning to be patient" },
        { p: "Leila teaches her small brother to read. She snaps at him, and hates it." },
        { table: { head: ["", "What she does", "What she feels"], rows: [["At first", "Counts to ten, because her aunt told her to", "Furious"], ["After some weeks", "Waits without counting", "Cross, now and then"], ["Later", "Sees that he is tired, and stops for the day", "Interested in how he is getting on"]] } },
        { list: ["The act came first. The feeling followed.", "She didn't only learn to wait. She learned to see what he needed.", "It runs both ways. If she had practised snapping, she would have got good at that. Playing the harp makes bad harpists as well as good ones."] },
        { h: "A puzzle, and his answer" },
        { p: "How can you do fair things if you aren't fair yet? It sounds like a circle." },
        { p: "Think of writing. A child can produce a correct sentence by luck, or because someone helps. A writer produces one because she knows how. The first is how you get to the second." },
        { h: "How long does a habit take?" },
        { evidence: { tag: "debated", t: "There is no magic number of days", body: "People picked one small thing to do every day, such as eating fruit or drinking water. The typical time before it was about as automatic as it would get was 66 days. But that ran from 18 days for one person to a projected 254 for another. A later review found times from 4 to 335 days, and rated this study low in quality. Among other things, it had no comparison group.", src: "Lally, van Jaarsveld, Potts & Wardle 2010; review, Singh and colleagues 2024" } },
        { callout: { t: "A habit isn't yet a virtue", body: "Eating an apple without thinking is a habit. Being generous without thinking would often go wrong: the wrong gift, or the wrong day. A virtue is awake. It sees what this moment needs." } }
      ] },
      { t: "The pushback", blocks: [
        { h: "Is there any such thing as character?" },
        { evidence: { tag: "debated", t: "In a hurry", body: "Students training for the church walked past a man slumped in a doorway. Of those who had been told that they were late, 10% stopped to help. Of those with time to spare, 63% did. It is one small study. Another well-known one, in which finding a coin made people far more helpful, has had trouble when repeated.", src: "Darley & Batson 1973; the coin, Isen & Levin 1972" } },
        { p: "If something so small matters so much, is anyone's kindness really \"settled\"? Gilbert Harman (1999) wondered whether there is any such thing as character. John Doris (2002) allowed us only narrow traits: kind to friends when at ease, say, but not kind everywhere." },
        { p: "The best replies:" },
        { list: ["Aristotle never said that virtue was common. He calls it rare (II.9). A study of ordinary people in a hurry is just what he would expect.", "One afternoon can't show what somebody is like. Character shows over years, and in many kinds of situation.", "Some did stop, even when they were late. Why them?"] },
        { p: "Even if the replies work, there is a lesson here. If you want to be kind, don't only train yourself. Leave the house ten minutes early." },
        { h: "Is it fair to praise people for their training?" },
        { p: "Aristotle says that the habits we form when we are young make \"a very great difference, or rather all the difference\" (II.1). But you didn't choose who brought you up." },
        { list: ["One answer: you didn't choose your start, but you go on training yourself every day after it.", "The worry that remains: some people start a long way behind, and wanting to change is partly trained too."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does Aristotle add to \"she did the right thing\" before he will call it virtue?", options: ["She knew it, chose it for itself, and is like that", "She found it hard, and had to force herself to do it", "She did more good than anybody else could have"], a: 0,
        why: ["Knowledge, choice and a settled character: the same act without them isn't yet virtue.", "Having to fight herself shows self-control. With the virtue, her feelings would be on her side.", "He isn't adding up results. He is asking where the act came from."] },
      { q: "Apply · Kit tells the truth to his teacher because he is sure to be found out. Does this show that he is honest?", options: ["Yes: what he said was perfectly true", "No: honest people never stop to think at all", "No: he didn't choose it for its own sake"], a: 2, apply: true, concept: "virtue",
        why: ["The act was the right one. But a liar who feared being caught would have done the same.", "Honest people do think. It is what they think about that matters.", "Take away the risk, and we have no idea what he would do."] },
      { q: "Apply · Two nurses are equally gentle with a rude patient. One has to bite her tongue. The other isn't even annoyed, as she can see that he is frightened. Which one has the virtue, for Aristotle?", options: ["The first, since she had to try so much harder", "The second, whose feelings fit the situation", "Both, since the patient was treated the same"], a: 1, apply: true, concept: "virtue",
        why: ["Her effort is admirable. But he would call it self-control, one step short.", "She sees more, and feels accordingly. That is a trained character, not just good behaviour.", "The act was the same. Virtue is also about what goes on behind it."] },
      { q: "Apply · Jonah wants to become more generous. Which plan would Aristotle choose?", options: ["Share something small every day, and notice what helps", "Read the best books on generosity until he feels ready to start", "Wait until he feels generous, so that his gifts are sincere"], a: 0, apply: true, concept: "habituation",
        why: ["We become generous by doing generous things. Noticing what helps is part of the training.", "He compares such people to patients who listen carefully to the doctor and then do nothing they were told.", "The feeling comes from the practice. If he waits for it, he may wait for ever."] },
      { q: "Apply · A father laughs whenever his son makes fun of people. \"He'll grow out of it.\" What would Aristotle say?", options: ["He will, since cruelty isn't in our nature", "He is learning to enjoy it, and that sticks", "It doesn't matter until he is old enough to choose"], a: 1, apply: true, concept: "habituation",
        why: ["Nothing in our nature settles it. We can be trained either way.", "Habits are made whether or not we mean to make them, and this one comes with a reward.", "By then his tastes will have been trained. What happens early makes a very great difference."] }
    ],
    stories: "Don't tell us that she has become brave. Show the same small moment three times: a phone ringing, a door, a dog. Change nothing but how long she waits, and what she is thinking about.",
    ref: "Virtue: a settled character that feels, chooses and acts well. Know it, choose it for itself, do it from a firm character. Habituation: you become what you practise, for good or bad. Self-control is one step short of virtue.",
    dialogue: { id: "P1.4", title: "Same act, same marks", start: "a",
      nodes: {
        a: q("ren", "sceptical", "Three wallets, all handed in. The owners are equally happy. Why should I care what was going on in anyone's head?", [
          c("Because next time there's no camera.", ["camera", "next", "time"], "b1", "You told Ren that the next time might go differently."),
          c("You're right. Only the act counts.", ["right", "act", "only", "counts"], "b2", "You agreed with Ren that only the act counts."),
          c("Because it shows what they're like.", ["shows", "like", "person"], "b1", "You said that it shows what sort of person each one is.")],
          c("", [], "b1", "You gave Ren a reason to care.")),
        b1: q("ren", "thinking", "Fine. But then the second one is my hero. He wanted that money and he still gave it back. The third one didn't even have to try!", [
          c("Yes. Hard things deserve more credit.", ["hard", "credit", "deserve", "effort"], "c", "You gave the most credit to the one who had to fight himself."),
          c("I'd still rather be the third.", ["rather", "third"], "c", "You would still rather be the one for whom it was easy."),
          c("Perhaps the third did try, years ago.", ["years", "ago", "perhaps", "practice"], "c", "You thought that the easy one might have done her trying long ago.")],
          c("", [], "c", "You compared the second with the third.")),
        b2: q("kurenai", "curious", "Then I'll ask you something. You may lend your diary to one of the three. Does it matter which?", [
          c("Yes. I'd lend it to the third.", ["third", "yes", "lend"], "c", "But when it was your own diary, you chose the third."),
          c("No. They all gave the wallet back.", ["all", "wallet", "gave"], "c", "And you would have trusted any of them with your diary.")],
          c("", [], "c", "You thought about whom you would trust.")),
        c: q("kurenai", "thinking", "Suppose that you're the first one, and you'd like to be the third. Where would you begin?", [
          c("Hand in small things when nobody's looking.", ["small", "nobody", "hand", "practise"], "e1", "You would begin by practising on small things."),
          c("Find out why I'd want to keep it.", ["why", "find", "understand"], "e2", "You would begin by understanding what you want."),
          c("You can't. People are what they are.", ["cant", "people are", "born"], "e3", "You thought that people don't change much.")],
          c("", [], "e1", "You found a place of your own to begin.")),
        e1: end("kurenai", "pleased", "Aristotle's answer exactly. You act like the person you want to be, until it isn't acting. How much to do, and when, is the next lesson."),
        e2: end("kurenai", "pleased", "He would add one thing: don't stop there. Understanding tells you which way to go. Only the doing gets you there."),
        e3: end("ren", "surprised", "Then who taught you to queue? I've met four-year-olds. Nobody is born like that!")
      } }
  });

  /* ================= P1.5 The doctrine of the mean ================= */
  C({ id: "golden-mean", name: "The doctrine of the mean", lesson: "P1.5", gist: "A virtue lies between too much and too little, at the point that fits you and the situation.",
    keyPoints: ["A virtue lies between two faults: too much and too little", "The right amount depends on the person and the situation", "It isn't a sum, or always the middle, or always moderate", "It covers when, with whom, why and how, not only how much", "Some acts, such as murder, have no right amount"],
    cards: [["What does the doctrine of the mean say?", "A virtue lies between two faults, one of too much and one of too little, at the point that fits you and the situation."],
      ["Courage lies between two faults. Which?", "Cowardice, which is too much fear and too little confidence, and rashness, which is too much confidence."],
      ["Does the mean tell you always to be moderate?", "No. If something is truly outrageous, being very angry may be the right amount. Half-hearted anger would miss."],
      ["Why isn't there a right amount of theft?", "Some acts are already bad in themselves. The mean is for feelings and acts that can be done well or badly."],
      ["You know that you tend to be too timid. What does Aristotle advise?", "Lean towards the other side, as you would bend a crooked stick past straight, so that it comes to rest nearer the middle."]],
    links: [{ to: "virtue", type: "says where to find" }, { to: "phronesis", type: "is judged by" }, { to: "habituation", type: "is aimed at by" }, { to: "action-guidance-problem", type: "is open to" }] });
  R("golden-mean", {
    evaluate: judge("Two friends run a stall for charity. Rosa gives away half the cakes to people who look sad. Pete counts every crumb, and won't let a small child off ten pence. \"The mean is easy,\" says their teacher. \"Give away a quarter.\"",
      "Has the teacher understood the doctrine of the mean?",
      "Takes a side, and says what the right amount of giving would depend on here",
      "Gives the best point for the other side",
      "Names a fact about the stall or the people that would change what the right amount is") });
  L({ id: "P1.5", n: 5, unit: "P1.U1", title: "The doctrine of the mean", kind: "explain",
    can: "Find the two faults on either side of a virtue, and say why the mean isn't just \"everything in moderation\".",
    concepts: ["golden-mean"], main: "golden-mean", sittings: [2],
    prompt: { q: "Explain to a friend what Aristotle's mean is, and why it doesn't tell you always to be moderate." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren is cooking. \"No chilli is boring. The whole jar is madness,\" he says. \"So: half the jar. The golden mean!\" An hour later nobody can speak. Kurenai drinks a third glass of milk. \"That,\" she says at last, \"was not the mean.\"" },
        { vote: { q: "A friend has been treated very unfairly. How angry should you be for her sake?", options: ["Not at all: anger never helps", "Moderately: never too much of anything", "It depends on what was done to her", "As angry as I can be"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Two ways to miss" },
        { p: "Food keeps you alive. Too much harms you, and so does too little. Aristotle says that character works the same way (Nicomachean Ethics II.2). Every virtue of character, he thinks, has a fault on each side." },
        { table: { head: ["It is about", "Too little", "The virtue", "Too much"], rows: [["Confidence in danger", "Cowardice", "Courage", "Rashness"], ["Giving", "Meanness", "Generosity", "Throwing money away"], ["What you say about yourself", "Mock modesty", "Truthfulness", "Boasting"], ["Joking", "Having no sense of fun", "Wit", "Playing the clown"], ["Anger", "Letting anything pass", "Good temper", "A hot temper"]] } },
        { list: ["Each virtue has two opposites, not one.", "From one end, the middle looks like the other end. Cowards call the brave person rash, and rash people call her a coward (II.8)."] },
        { h: "The middle of what?" },
        { p: "Not the middle of the jar. Aristotle's own example is food for athletes. Say that ten pounds is too much for somebody, and two is too little." },
        { table: { head: ["", "How you find it", "The answer"], rows: [["The middle of the numbers", "Halfway between two and ten", "Six, for everybody"], ["The mean for this person", "Ask who is eating, and what for", "It varies: six could be \"too little for Milo, too much for the beginner in athletic exercises\" (II.6, trans. Ross)"]] } },
        { p: "Milo was a champion wrestler. The trainer isn't guessing, and it isn't a matter of taste. There is a right amount for Milo. It just isn't yours." },
        { concepts: ["golden-mean"] }
      ] },
      { t: "The case", blocks: [
        { h: "How to be angry well" },
        { p: "Getting angry is easy, Aristotle says. Anyone can do it. What is hard is to feel it \"at the right times, with reference to the right objects, towards the right people, with the right motive, and in the right way\" (II.6)." },
        { p: "In front of the whole class, Dan mimics the way Ola talks. Her friend Priya sees it." },
        { table: { head: ["What Priya might do", "What has gone wrong"], rows: [["Shrug: \"It's only a joke.\"", "Too little: this deserves anger"], ["Shout at the whole class", "The wrong people"], ["Say nothing, and snap at her mother that evening", "The wrong person, and the wrong time"], ["Tell Dan off loudly, enjoying the audience", "The wrong motive"], ["Tell Dan at once, firmly, that it was cruel, then sit with Ola", "Nothing: this could be the mean"]] } },
        { list: ["So \"how much\" is only one part of it.", "The mean can be strong. If Dan had done something far worse, much more anger would be right."] },
        { h: "Three tips for hitting it" },
        { p: "There are many ways to miss and few to hit, so he gives some practical advice (II.9)." },
        { list: ["Steer away from the worse fault. Cowardice, he says, is further from courage than rashness is (II.8).", "Know which way you lean, and pull the other way, \"as people do in straightening sticks that are bent\".", "Be on your guard with what you enjoy. It is hard to judge a thing that is charming you."] },
        { callout: { t: "Try it on yourself", body: "Pick one row of the first table. Which side do you lean to? What would one small pull the other way look like this week? You don't have to tell anyone." } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"So it's just moderation?\"" },
        { p: "No, though it is often sold that way. The famous name \"golden mean\" isn't even Aristotle's. It comes from the Roman poet Horace, who was praising a life spent in neither a hovel nor a palace." },
        { p: "And some things have no right amount. There is no such thing as stealing from the right person at the right time. With theft or murder, says Aristotle, \"simply to do any of them is to go wrong\" (II.6)." },
        { h: "\"Then it tells me nothing\"" },
        { p: "This is the strongest objection. \"Be as angry as you should be\" is true, and no help. It is like a map that says \"the treasure is in the right place\"." },
        { list: ["The reply: he never promised a rule. He tells you what to look at (who, when, why, how) and which two ways you can go wrong.", "He also hands the hard part to somebody: a person with good judgement. You can fairly ask how we would recognise one. That is the next lesson."] },
        { h: "\"Not everything is a matter of amount\"" },
        { list: ["If you help a friend in order to show off, you haven't helped too much or too little. You have done it for the wrong reason. Rosalind Hursthouse (1981) argued that the wrong reason isn't an amount at all.", "The Stoics, a later school, thought that we would be better off with no anger at all. Aristotle's side: if you feel nothing at all when Ola is mocked, haven't you missed something?", "Say that you have promised to be in two places at once. No middle point between them will help you.", "The reply: take \"the mean\" as a picture of getting it just right, in every respect. But then, some say, the picture of a line with two ends isn't doing much work."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does \"the mean relative to us\" mean?", options: ["The point halfway between the two worst faults", "Whatever amount each of us happens to prefer", "The amount that suits this person and case"], a: 2,
        why: ["That is the middle of the numbers: six pounds for everybody, whether champion or beginner.", "It isn't a matter of taste. A trainer can be wrong about what an athlete needs, and so can the athlete.", "Milo needs more than a beginner does. For each of them there is still a right amount."] },
      { q: "Apply · A company has cheated hundreds of old people out of their savings. Vic says, \"Let's not be extreme. The mean is to be a little annoyed.\" What would Aristotle say?", options: ["Great anger may be the mean here", "Vic is right, as the mean is moderate", "Anger is a fault, so none is best"], a: 0, apply: true, concept: "golden-mean",
        why: ["The mean fits what happened. Being a little annoyed at a great wrong is too little.", "He never says that it is always a middling amount. It is the right amount, and that can be a lot.", "He thinks that there is such a thing as too little anger. Some things deserve it."] },
      { q: "Apply · Someone says, \"Everything has a mean. So there must be a right amount of cheating in exams: not too often, and only in small ways.\" What is the mistake?", options: ["The right amount is one that nobody will notice", "The mean of cheating depends on the subject", "Cheating is already wrong, in any amount"], a: 2, apply: true, concept: "golden-mean",
        why: ["That is about being caught. It says nothing about whether cheating can be done well.", "This still looks for a right amount. Aristotle would say that there isn't one to find.", "Its name already says that it is unfair. The mean is for things that can be done well or badly, such as giving or joking."] },
      { q: "Apply · Hana knows that she always gives in, just to keep the peace. What would Aristotle advise for this week?", options: ["Aim exactly at the middle, and go no further", "Lean towards speaking up, even too far", "Say yes to everything, and learn to like it"], a: 1, apply: true, concept: "golden-mean",
        why: ["If you always drift one way, aiming at the middle leaves you short of it.", "A bent stick is straightened by bending it past straight. She is likely to end up nearer the mean.", "That trains the fault. She would get even better at giving in."] },
      { q: "Which of these is a fair complaint against the doctrine of the mean?", options: ["It asks us all to have no strong feelings at all", "It says that brave people never feel afraid", "It doesn't tell you what the right amount is"], a: 2,
        why: ["It doesn't. Strong feelings can be exactly right, if the situation calls for them.", "It says that they feel fear in the right way, and about the right things.", "You need good judgement to find it. His reply is that no rule could do that job for you."] }
    ],
    stories: "Give your hero a good quality, then turn it up one notch in every chapter. Generous, then careless, then ruined. Let nobody around them notice the chapter where it stopped being a virtue.",
    ref: "The mean: a virtue lies between too much and too little, at the point that fits you and the situation. It isn't halfway, and it isn't always mild. Some acts have no mean. If you lean one way, pull the other.",
    dialogue: { id: "P1.5", title: "Half a jar of chilli", start: "a",
      nodes: {
        a: q("ren", "conceding", "All right, half a jar was a mistake. But I did take the middle. Where did I go wrong?", [
          c("The middle of the jar isn't the mean.", ["jar", "middle", "mean"], "b1", "You told Ren that he had found the middle of the wrong thing."),
          c("You forgot who was eating.", ["who", "eating", "forgot"], "b1", "You told Ren that he had forgotten who was eating."),
          c("You should use less of everything.", ["less", "everything", "careful"], "b2", "You told Ren to use less of everything.")],
          c("", [], "b1", "You told Ren where he went wrong.")),
        b1: q("ren", "thinking", "So for my grandmother, no chilli, and for my uncle, the whole jar. Then it's just taste! There's no right answer.", [
          c("There is, for each of them.", ["each", "there is", "them"], "c", "You said that there is a right answer for each person."),
          c("With food, yes. Not with courage.", ["courage", "food", "with food"], "c", "You said that courage isn't a matter of taste, even if food is."),
          c("I think it is just taste.", ["taste", "just", "think"], "c", "You thought that it came down to taste.")],
          c("", [], "c", "You answered Ren about taste.")),
        b2: q("kurenai", "curious", "Less of everything? Yesterday a boy pushed Ren's little cousin off her bicycle and laughed. Should Ren have been a little bit cross?", [
          c("No. He should be properly angry.", ["properly", "angry", "no"], "c", "But there you wanted proper anger, and not a little."),
          c("Yes. Staying calm is always better.", ["calm", "always", "yes"], "c", "And you would have kept Ren calm even then.")],
          c("", [], "c", "You thought about how angry Ren should have been.")),
        c: q("kurenai", "thinking", "Then here is the hard part. How would you find the right amount, when nobody has written it down?", [
          c("Ask someone with good judgement.", ["ask", "judgement", "someone"], "e1", "To find the right amount, you would ask somebody with good judgement."),
          c("Try it, and see how I went wrong.", ["try", "see", "went"], "e2", "To find the right amount, you would try, and learn from the misses."),
          c("You can't. That's why it's useless.", ["cant", "useless"], "e3", "You thought that the mean gives no help at all.")],
          c("", [], "e1", "You had your own way of finding it.")),
        e1: end("kurenai", "pleased", "Aristotle says so too, and he has a name for what that person has. It's the next lesson. Until then, no more chilli."),
        e2: end("ren", "pleased", "Exactly what I'm doing! Tonight, a quarter of a jar. And this time I'll ask who's coming first."),
        e3: end("kurenai", "curious", "It won't give you an amount. But it told you that there were two ways to go wrong, and Ren had only thought of one. Is that nothing?")
      } }
  });
  M.spine();
})();

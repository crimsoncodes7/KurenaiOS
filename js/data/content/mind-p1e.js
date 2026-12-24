/* Kurenai OS — data/content/mind-p1e.js
   Mind · Philosophy · P1.U3, Applied cases: P1.18 to P1.24 (docs/mind-plan.md §2.1). AUTHORED and original.
   How to argue a real case, then five of them: care, animals, giving, duties that clash and machines, on
   F2's page contract and blocks (js/data/content/mind-f2.js says what each part is). Aristotle is quoted in
   W. D. Ross's translation and Bentham in his own English, both out of copyright and copied from the text;
   everyone later, Ross's own ethics (1930) included, is in our own words with author, work and year. Every
   school, app, bus and person in the cases is invented, and so are their numbers. */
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

  /* ================= P1.18 How to argue a real case ================= */
  C({ id: "facts-and-values", name: "Facts and values", lesson: "P1.18", gist: "What is the case, and what matters about it: two questions inside most moral arguments.",
    keyPoints: ["A question of fact asks what is so, and finding out more could settle it", "A question of value asks what matters, or what we should do about it", "Most real moral arguments hold both, mixed together", "Settling the facts can end the quarrel, or show you what is left of it", "Some words, such as \"spying\" or \"cruel\", describe and judge at once"],
    cards: [["In an argument, how can you tell a question of fact from a question of value?", "Ask whether finding out more could settle it. If you would still disagree with all the facts in, it is about values."],
      ["Why sort out the facts first in a moral argument?", "It may end the quarrel. If it doesn't, you know that what is left is about what matters."],
      ["What is the trouble with calling a camera \"spying\"?", "The word describes and judges at once. It slips in the verdict before anyone has argued for it."]],
    confusables: ["is-ought-gap"], links: [{ to: "is-ought-gap", type: "rests on" }, { to: "moral-disagreement", type: "sorts out" }, { to: "argument-by-analogy", type: "comes before" }] });
  C({ id: "argument-by-analogy", name: "Argument by analogy", lesson: "P1.18", gist: "This case is like that clear one in the way that matters, so judge them alike.",
    keyPoints: ["Start from a case where the verdict is clear", "Say what the new case shares with it", "The shared feature has to be the one that makes the first verdict right", "Attack it by finding a difference that matters, not just any difference", "It can support a verdict, but never prove it"],
    cards: [["How does an argument by analogy work?", "It takes a case we already agree about, shows that the new case is like it in the way that matters, and judges both alike."],
      ["What is the best way to attack an analogy?", "Find a difference between the two cases that matters to the verdict. Any two things differ somehow, so \"they're different\" isn't enough."],
      ["Analogy and counter-case: what is the difference?", "An analogy uses a similar case to support a verdict. A counter-case is one where a principle gives the wrong answer, so it tests the principle.", "distinction"]],
    links: [{ to: "induction", type: "is a kind of" }, { to: "facts-and-values", type: "needs first" }, { to: "acts-and-omissions", type: "is used to test" }, { to: "steelman", type: "is sharpened by" }] });
  R("facts-and-values", {
    explain: { q: "Explain to a friend how to split a moral argument into its facts and its values, and why that helps." },
    evaluate: judge("Two parents argue about homework for seven-year-olds. \"It's wrong to steal their evenings,\" says one. \"It's wrong to let them fall behind,\" says the other. A third says: \"Just look up whether homework works. Then there's nothing left to argue about.\"",
      "Is the third parent right?",
      "Takes a side, and says which part of the quarrel the facts could or couldn't settle",
      "Gives the best point for the other side",
      "Names a finding that would change what you say, or says why none could") });
  R("argument-by-analogy", {
    evaluate: judge("A café plays songs from a paid music app without paying the extra fee for playing them in public. \"It's like lending a friend a book,\" says the owner. \"No,\" says a songwriter. \"It's like opening a cinema with a film you bought for home.\"",
      "Which is the better analogy?",
      "Picks one, and names the feature that makes it the better match",
      "Gives the best point for the other analogy",
      "Names a change to the café that would make you switch") });
  L({ id: "P1.18", n: 1, unit: "P1.U3", title: "How to argue a real case", kind: "explain",
    can: "Take a real moral question apart: the facts, the principle, the analogy and the case that breaks it.",
    concepts: ["facts-and-values", "argument-by-analogy"], main: "argument-by-analogy", sittings: [2],
    prompt: { q: "Explain to a friend how an analogy can support a view about right and wrong, and how somebody could attack it." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The library's new reading app notes every page you read, and how long you took over it. Ren shuts his book. \"That's spying!\" \"It's a page counter,\" says the librarian. \"It helps us choose.\" Kurenai looks from one to the other. \"You agree about what it does. You've only picked different words. So when does the argument start?\"" },
        { vote: { q: "Should the library use the app?", options: ["Yes: it helps them to help us", "Only if you can say no to it", "No: what I read is my business", "I'd need to know more first"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "1. Split the facts from the values" },
        { p: "Moral arguments go round in circles when two kinds of question are mixed up. Pull them apart first." },
        { table: { head: ["Question", "Kind", "What would settle it"], rows: [["Who can see the record?", "Fact", "Ask, and read the terms"], ["Do pupils read more with it?", "Fact", "A fair test"], ["Does it matter if nobody asked us?", "Value", "Reasons, not measurements"], ["Is more reading worth less privacy?", "Value", "Reasons again"]] } },
        { list: ["The test: if you both knew every fact, would you still disagree? Then what is left is about values.", "Watch for words that do both jobs. \"Spying\" describes the app and condemns it in one go. So does \"helping\", the other way round."] },
        { h: "2. Give a principle" },
        { p: "A principle is a general reason. It covers this case and others like it. \"I don't like it\" covers only you. \"Nobody should record what you read without asking\" covers every library." },
        { h: "3. Try an analogy" },
        { p: "Find a case where nearly everybody agrees. Then argue that yours is like it in the way that matters." },
        { std: { premises: ["It would be wrong for a librarian to read over your shoulder and write it all down, unless you had said yes.", "The app is like that librarian in the way that matters: somebody keeps a record of what you read, and you never said yes."], conclusion: "It is wrong to use the app without asking." } },
        { h: "4. Look for the counter-case" },
        { p: "A counter-case is one that your principle covers, but where its answer looks wrong. Find it yourself, before somebody else does." },
        { concepts: ["facts-and-values", "argument-by-analogy"] }
      ] },
      { t: "The case", blocks: [
        { h: "Ren's argument, worked through" },
        { list: ["Principle: \"Nobody should record what you read without asking you.\"", "Counter-case: the library already keeps a list of the books you have out. Nobody asked you, and hardly anybody minds. How else would they get them back?"] },
        { p: "So the principle is too wide. Ren has three honest moves:" },
        { table: { head: ["Move", "What he says", "The price"], rows: [["Narrow it", "\"Nobody should record more than the job needs, unless you say yes.\"", "He must now show what the job needs"], ["Bite the bullet", "\"Then the loans list is wrong too.\"", "He must defend something that looks odd"], ["Drop it", "\"Then recording wasn't what bothered me.\"", "He has to find the real reason"]] } },
        { p: "He narrows it. Lending a book needs a list of loans. It doesn't need to know that you spent nine minutes on page 40." },
        { map: { rows: [{ t: "The library shouldn't use the app without asking.", j: null, d: 0 }, { t: "Nobody should record more than the job needs, unless you say yes.", j: "because", d: 1 }, { t: "A librarian who noted every page over your shoulder would be doing wrong.", j: "because", d: 2 }, { t: "Choosing and lending books doesn't need a record of every page.", j: "because", d: 1 }, { t: "The app may show which books people give up on.", j: "but", d: 2 }], caption: "The principle, the analogy that supports it, a claim of fact, and the best point against." } },
        { h: "Now attack the analogy" },
        { list: ["\"The librarian is a person, and the app isn't.\" Does that matter? It might, if no human ever looks at the record.", "\"The librarian would put me off reading.\" That matters too, if the app wouldn't.", "\"The app is on a screen.\" True, and beside the point."] },
        { p: "A good attack names a difference and says why it changes the verdict. The first two do. And notice that the first one has turned into a question of fact: who looks?" }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"You can find an analogy for anything\"" },
        { list: ["True. The app is also like a shop that counts its visitors, and nobody minds that.", "So don't stop at one. Put the rival analogies side by side, and ask which feature decides between them: is it counting, or knowing that it was you?"] },
        { h: "Clear cases can fool us" },
        { evidence: { tag: "robust", t: "The order of the cases moves the verdict", body: "People judged pairs of moral puzzles, some in one order and some in the other. Meeting the same puzzle second, instead of first, changed some people's verdicts on it. Professional philosophers were moved about as much as other academics. Being asked to stop and think about other versions didn't cure it.", src: "Schwitzgebel & Cushman 2012 and 2015" } },
        { p: "So try your cases in a different order. If the verdict flips, it was leaning on the order and not on the reasons." },
        { h: "Which one gives way?" },
        { list: ["Sometimes a case makes you mend the principle. Sometimes the principle makes you change your mind about the case.", "John Rawls (1971) thought that good moral thinking works from both ends, until the principles and the cases fit together.", "A critic asks: what if they fit together, and are all wrong? A tidy set of views can still be a mistaken one."] },
        { h: "Do facts and values come apart so neatly?" },
        { p: "Call somebody \"cruel\". Have you described her, or judged her? Bernard Williams (1985) argued that words like this do both, and can't be pulled into two clean halves. Splitting facts from values is a useful tool. Whether it cuts all the way down is still argued about." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Two friends argue about a later start to the school day. Which question is one of value?", options: ["Would pupils really sleep for longer?", "Is extra sleep worth a later finish?", "Would the buses still run on time then?"], a: 1,
        why: ["A trial could settle it. That makes it a question of fact.", "Suppose that you knew exactly how much sleep and how late a finish. You would still have to say which matters more.", "The bus company could tell you. It is a fact, though a useful one."] },
      { q: "\"It's wrong to break a promise,\" says Omar. Which of these is a counter-case?", options: ["Breaking a promise to meet, to help a hurt stranger", "Breaking a promise to keep a secret, just for a laugh", "Keeping a promise to help, although it's raining hard"], a: 0,
        why: ["His principle covers it and calls it wrong. Most people think that it is right. So the principle needs mending.", "The principle calls this wrong, and it looks wrong. That supports him.", "The principle is happy here, and so are we. It takes a clash to test it."] },
      { q: "Apply · \"The new cameras in the corridor are a disgrace: it's plain spying,\" says a pupil. What should you ask first, to find out what the quarrel is about?", options: ["\"How would you like it if somebody spied on you all day long?\"", "\"Isn't it a bigger disgrace that people get bullied there?\"", "\"What do they record, who sees it, and would that be wrong?\""], a: 2, apply: true, concept: "facts-and-values",
        why: ["That keeps the loaded word, and takes the verdict for granted.", "That throws a loaded word back. Nobody has yet said what the cameras do.", "It unpacks \"spying\" into the facts, and then a separate question about what is wrong with them."] },
      { q: "Apply · \"Copying one line of code from a website is like copying in an exam, so it's cheating.\" Which reply attacks the analogy best?", options: ["\"An exam is on paper, and code is on a screen.\"", "\"An exam tests what you know. This job doesn't.\"", "\"Lots of people copy code, so it can't be cheating.\""], a: 1, apply: true, concept: "argument-by-analogy",
        why: ["That is a difference, but not one that matters. Copying in an exam on a screen is still cheating.", "Copying in an exam is wrong because it fakes what is being tested. If nothing is being tested, that reason has gone.", "That doesn't touch the analogy. It appeals to what everybody does."] },
      { q: "Your principle gives an answer in one case that looks plainly wrong. What does good arguing ask of you?", options: ["Mend the principle, or defend the odd answer openly", "Drop the principle, since one bad case disproves it all", "Keep the principle, and leave that awkward case out"], a: 0,
        why: ["Both are honest. Either way, you say what it costs you.", "Perhaps you will have to. But a small repair is often enough, and is worth trying first.", "Leaving it out hides the problem. Somebody else will find that case for you."] }
    ],
    stories: "Give two characters the same facts and different words for them: \"rescued\" and \"stole\", \"loyal\" and \"complicit\". Let them argue about the word for a whole scene before either sees that the facts were never in doubt.",
    ref: "1. Split facts from values: would you still disagree if you knew it all? 2. Give a principle that covers more than this case. 3. Analogy: a clear case, alike in the way that matters. 4. Find the counter-case. Then mend it, bite the bullet or drop it.",
    dialogue: { id: "P1.18", title: "Just like a postcard", start: "a",
      nodes: {
        a: q("ren", "serious", "Isla read a message on my phone. She says it was lit up on the table, so it's just like reading a postcard. Is it?", [
          c("Yes. Anybody could have seen it.", ["anybody", "seen", "yes"], "b1", "You started on Isla's side: anybody could have seen it."),
          c("No. A postcard is meant to be open.", ["meant", "open", "no"], "b2", "You said that a postcard is written to be seen."),
          c("It depends on what she did next.", ["depend", "next", "did"], "b3", "You wanted to know what she did next.")],
          c("", [], "b2", "You weighed up Isla's postcard.")),
        b1: q("kurenai", "curious", "Suppose that you leave your diary open on the table. Anybody could see that as well. May they read it?", [
          c("No. So \"could see it\" isn't enough.", ["enough", "isnt", "no"], "c", "The open diary showed you that being able to see something isn't permission."),
          c("Yes. Don't leave it open, then.", ["leave", "dont", "yes"], "c", "You bit the bullet about the diary.")],
          c("", [], "c", "You tried the open diary against the postcard.")),
        b2: q("kurenai", "thinking", "Good: that's a difference. Why does it matter to the verdict?", [
          c("The sender of a postcard has accepted it.", ["accept", "sender"], "c", "You said that whoever writes a postcard has accepted that others may read it."),
          c("Ren's friend thought only Ren would read it.", ["friend", "thought", "only"], "c", "You thought of the friend who wrote to Ren alone.")],
          c("", [], "c", "You said why the difference matters.")),
        b3: q("ren", "thinking", "She read the whole thing. Then she scrolled up.", [
          c("Then the postcard is no help to her.", ["help", "postcard"], "c", "You saw that nobody scrolls up on a postcard."),
          c("Glancing is one thing. Scrolling is another.", ["glanc", "scroll"], "c", "You split one act into two, glancing and scrolling.")],
          c("", [], "c", "You looked at what she did, step by step.")),
        c: q("kurenai", "curious", "So give me a principle. One that covers the phone, the diary and the postcard.", [
          c("Ask first, unless it was meant for everyone.", ["ask", "unless", "everyone"], "e1", "Your principle: ask first, unless it was meant for everyone."),
          c("If you'd hide it from them, don't do it.", ["hide", "from them"], "e2", "Your principle: if you would hide it from them, don't do it."),
          c("I can judge the cases. The rule is harder.", ["judge", "rule", "harder"], "e3", "You were surer of the cases than of any rule.")],
          c("", [], "e3", "You looked for one principle behind three cases.")),
        e1: end("kurenai", "pleased", "Neat, and it handles all three. Now go looking for the case that breaks it. A note that says somebody is in danger, perhaps?"),
        e2: end("ren", "amused", "I like that one. Though I hid her birthday present from her, and I'm not sorry. You may have to mend it."),
        e3: end("kurenai", "pleased", "Many careful people would say the same. Then use the cases. Put the new one beside the clear one, and ask what is different.")
      } }
  });

  /* ================= P1.19 Care and the people in front of you ================= */
  C({ id: "care-ethics", name: "Care ethics", lesson: "P1.19", gist: "Morality begins with the people who depend on one another, and with answering what they need.",
    keyPoints: ["It starts from relationships between particular people, not from strangers with equal claims", "It asks who needs what, and how I should respond", "Good care attends to what this person needs, not to what I would want in their place", "Care is more than a feeling: you notice, take it on, do it well and see how it lands", "Its hard questions: people far away, and carers who give too much"],
    cards: [["What does care ethics ask first?", "Who needs something here, and how should I respond? It starts from people and their ties, not from a rule for everyone."],
      ["In care ethics, why isn't it enough to feel for somebody?", "Care is something you do. You notice the need, take it on, meet it well, and check how the other person receives it."],
      ["Care and impartial fairness: what is the difference?", "Fairness asks what anyone would be owed. Care asks what this person, tied to me in this way, needs from me now.", "distinction"]],
    links: [{ to: "duty-and-inclination", type: "gives feeling back its place" }, { to: "rule-utilitarianism", type: "contrasts with" }, { to: "phronesis", type: "needs" }, { to: "moral-status", type: "grounds in relationships" }, { to: "demandingness", type: "gives one answer to" }] });
  R("care-ethics", {
    evaluate: judge("Dev's mother looks after his grandfather every day. She is good at it, and she is worn out. Dev's uncle lives ten minutes away and never comes. \"She's just the caring one,\" he says. \"It suits her.\"",
      "Is caring well a good enough reason for the work to stay with her?",
      "Takes a side, and says what care asks of each of them",
      "Gives the best point for the other side",
      "Names a fact about the family that would change your answer") });
  L({ id: "P1.19", n: 2, unit: "P1.U3", title: "Care and the people in front of you", kind: "explain",
    can: "Say what care ethics sees that rules and totals can miss, and where it runs into trouble.",
    concepts: ["care-ethics"], main: "care-ethics", sittings: [2],
    prompt: { q: "Explain to a friend what care ethics asks first, and what counts as caring well." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"Three friends, one free hour,\" says Ren. \"Twenty minutes each. Nobody can say that's unfair.\" Kurenai reads his list. \"Sami's dog died this morning.\" Ren looks at the clock, and then at the list. \"…Twenty-five?\"" },
        { vote: { q: "How should Ren spend the hour?", options: ["Twenty minutes each: fair is fair", "All of it with Sami", "Ask the three of them what they'd like", "It's his hour, so he can do as he likes"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "A different place to start" },
        { p: "Bentham counts everyone the same. Kant asks for a rule that anyone could follow. Both picture you as one judge among equal strangers. Care ethics says that nobody's life begins like that." },
        { list: ["You were a baby. You are alive because somebody fed you and kept you warm.", "All of us have needed care, and most of us will again. Needing people isn't a flaw in the picture. It is the picture.", "So start there: with people who are tied to one another, and with what they need."] },
        { h: "What caring well asks" },
        { p: "Nel Noddings (1984) describes a carer who really takes in the other person: how things are for him, not how they would be for her. For a while, his aims move her. And it isn't finished until he can respond to it." },
        { p: "Joan Tronto (1993) turns this into four things that can go right or wrong. Say that your grandfather has stopped cooking for himself." },
        { table: { head: ["Part of care", "Done well", "Gone wrong"], rows: [["Attention", "You notice that the fridge is empty", "\"He'd say if something was up\""], ["Responsibility", "You see to it that somebody goes", "\"Someone ought to do something\""], ["Competence", "You bring food that he can eat", "You bring a curry he can't chew"], ["Responsiveness", "You see that he hates being fed, so you cook together", "You are hurt that he isn't grateful"]] } },
        { list: ["A warm feeling gets you as far as row one, if that.", "And look at row three. In care ethics, meaning well and doing it badly is still a failure of care."] },
        { concepts: ["care-ethics"] }
      ] },
      { t: "The case", blocks: [
        { h: "Jake, Amy and the chemist" },
        { p: "Carol Gilligan (1982) looked again at how children had been marked on a famous puzzle. Heinz's wife is very ill. A chemist has the medicine, at a price that Heinz can't pay. Should Heinz steal it? Two eleven-year-olds answer." },
        { table: { head: ["", "Jake", "Amy"], rows: [["What he or she sees", "A clash of rules: life against property", "People who are tied to one another, and a chemist who isn't listening"], ["The answer", "Steal it. A life matters more than money", "Don't. If he went to prison, who would look after her? Go back and talk to the chemist"], ["What is still needed", "The right order of the rules", "A way for all of them to go on"]] } },
        { list: ["On the usual scale, Amy looked less grown-up. She didn't seem to have seen the point of the puzzle.", "Gilligan's reply: she saw a different point. Jake solves a sum with people in it. Amy asks what will become of the people.", "She called it a different voice, and said that the scale had been built to hear only one."] },
        { evidence: { tag: "debated", t: "Is it a woman's voice?", body: "Gilligan linked the voice of care with women. When many studies were put together, women did use care reasoning a little more, and men justice reasoning a little more. Both gaps were small. The two ways of thinking are real. Sorting the sexes by them isn't well supported.", src: "Gilligan 1982; the studies put together by Jaffee & Hyde 2000" } },
        { h: "What people think we owe our own" },
        { evidence: { tag: "robust", t: "Near ones first, but not always", body: "In short stories, somebody who helped a stranger was judged a better person than somebody who helped a relative. But when there was a choice between the two, choosing the stranger looked worse. This turned round when the helper's job was to treat everyone alike. It shows what people think, and not that they are right.", src: "McManus, Kleiman-Weiner & Young 2020" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "What about everybody else?" },
        { p: "If care follows the ties that I already have, then people far away seem to drop out. So do people whom nobody loves." },
        { list: ["The worry: a judge who favours her cousin cares for him, and wrongs everyone else.", "One reply: ties can be widened. We learn what need looks like at home, and can then recognise it further off.", "Another: care was never meant to work alone. Virginia Held (2006) thinks that we need both care and justice, with care as the wider of the two."] },
        { h: "Who does the caring?" },
        { p: "Praising people for giving themselves up to others can be very handy for the others. Most caring work has been done by women, often unpaid. Several of the sharpest critics were feminists themselves." },
        { list: ["The reply from inside care ethics: a carer has needs too. If the care runs only one way, something has gone wrong with it.", "Is that enough? Or do you need the word \"unfair\" to say what is wrong? Then justice has come back in by the side door."] },
        { h: "\"But what do I do?\"" },
        { p: "Two people need you at once. Care tells you to look hard at both. It doesn't give you a rule for choosing. Its friends say that no honest theory does. You have met that reply before, from Aristotle." },
        { callout: { t: "The best way to use it", body: "Ask what a rule would say. Then ask who is in the room, what each of them needs, and who will be left to look after things when you have done the right thing and gone home." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which question does care ethics put first?", options: ["Which rule could everybody follow here?", "Which choice adds up to the most good?", "Who needs something, and what from me?"], a: 2,
        why: ["That is close to Kant's question. It leaves out who these people are to you.", "That is the utilitarian's. In it, everybody counts the same, and your friends get no special place.", "It starts from particular people, their needs, and your tie to them."] },
      { q: "Amy says that Heinz shouldn't steal the medicine. What is behind her answer, as Gilligan reads it?", options: ["Property matters more to her than one life does", "She is thinking of what will become of them all", "She hasn't understood that his wife is very ill"], a: 1,
        why: ["She never says so. She wants the wife to get the medicine, by another road.", "Who will look after his wife if he is in prison? Could the chemist be brought round? She looks at the whole web of people.", "This was how her answer was marked down. But his wife's illness is just what she keeps coming back to."] },
      { q: "Apply · Priya's friend failed his driving test. She'd want to be left alone, so she leaves him alone. He feels dropped. What would Noddings say went wrong?", options: ["She answered her own need, and not his", "She should have treated all friends alike", "She cared too little to be of any use"], a: 0, apply: true, concept: "care-ethics",
        why: ["Taking in the other person means finding out how it is for him. She put herself in his place and stopped there.", "It is the other way round. Different friends need different things.", "She may care a great deal. The feeling was there, and the attention wasn't."] },
      { q: "Apply · A teacher gives every pupil the same two minutes of help. One of them has just lost her home in a flood. How would a care ethicist put the complaint?", options: ["She has broken a rule that every teacher must follow", "Equal minutes would produce lower marks overall", "She was even with them, but didn't look at them"], a: 2, apply: true, concept: "care-ethics",
        why: ["Two minutes each might be the rule. The complaint is about what the rule doesn't see.", "Perhaps, but that is a point about totals.", "Being even isn't the same as answering what each one needs. She missed the pupil in front of her."] },
      { q: "\"Care ethics lets you forget about strangers.\" Which is the strongest reply that its defenders give?", options: ["Care needs justice beside it, and can be widened", "Strangers have their own families to look after them", "Nobody can care about people they've never met"], a: 0,
        why: ["It admits the danger and answers it: ties can grow, and care needn't do the whole job alone.", "Some of them don't. That is just what the critic is worried about.", "That gives the critic everything he said. It is also untrue: people do."] }
    ],
    stories: "Let two characters do right by the same person. One keeps every rule. The other notices that she hasn't eaten. Then ask which of them she would ring at three in the morning, and what the other one feels when he finds out.",
    ref: "Care ethics (Gilligan 1982, Noddings 1984): start from people who depend on one another, and ask who needs what from me. Caring well: attention, responsibility, competence, responsiveness. Hard questions: strangers, worn-out carers, and choosing between two needs.",
    dialogue: { id: "P1.19", title: "Six o'clock", start: "a",
      nodes: {
        a: q("ren", "serious", "I said I'd help to clear the park at six. Twelve people are counting on me. Now my little cousin has rung. She starts at a new school tomorrow, and she's scared.", [
          c("Go to the park. You promised twelve people.", ["park", "promised", "twelve"], "b1", "You began with the promise to twelve people."),
          c("Go to your cousin. She needs you.", ["cousin", "needs"], "b2", "You began with the person who needed him."),
          c("Ask her what would help.", ["ask", "what would", "help"], "b3", "You began by asking her what would help.")],
          c("", [], "b3", "You looked for your own way through it.")),
        b1: q("kurenai", "curious", "There will be twelve of them there without you. Who else does she have, at six o'clock?", [
          c("Fair. The park can spare him.", ["spare", "fair"], "c", "You saw that one place could be filled, and the other couldn't."),
          c("If all twelve think like that, nobody comes.", ["all", "nobody", "everyone"], "c", "You held on: if everybody thought like that, nobody would come.")],
          c("", [], "c", "You weighed twelve against one.")),
        b2: q("kurenai", "thinking", "And if it were somebody else's cousin?", [
          c("Then it's somebody else's to answer.", ["else", "answer"], "c", "You said that a tie makes the need yours to answer."),
          c("She'd matter as much. I'm just not the one she rang.", ["matter", "rang", "much"], "c", "You said that she would matter as much, but that you were not the one she rang.")],
          c("", [], "c", "You asked what the tie adds.")),
        b3: q("ren", "surprised", "I did ask. She said, \"Nothing.\" Then she didn't hang up.", [
          c("Then it isn't nothing.", ["isnt", "not nothing"], "c", "You heard what she didn't say."),
          c("Take her at her word.", ["word", "take"], "c", "You took her at her word.")],
          c("", [], "c", "You listened to the silence on the line.")),
        c: q("kurenai", "thinking", "He goes to his cousin. What does he owe the people in the park?", [
          c("A message now, and a hand next week.", ["message", "week", "hand"], "e1", "You said that the park was still owed something."),
          c("Nothing. She came first.", ["nothing", "first"], "e2", "You said that nothing was owed once she came first."),
          c("I still think that he should have gone.", ["still", "gone", "should"], "e3", "You would have kept the promise.")],
          c("", [], "e1", "You thought about those left waiting.")),
        e1: end("kurenai", "pleased", "So the promise still counts, even when it loses. Keep hold of that thought. In three lessons' time it gets a name."),
        e2: end("ren", "thinking", "Hm. One of them was waiting by the gate with a second pair of gloves. I think I'll send the message."),
        e3: end("kurenai", "pleased", "There's care in that as well: twelve people, in the cold. Ring her from the gate, perhaps?")
      } }
  });

  M.spine();
})();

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
        { p: "Nel Noddings (1984) describes a carer who really takes in the other person: how things are for him, not how they would be for her. For a while, his aims move her. And it isn't complete until he takes the care in, and responds to it." },
        { p: "Joan Tronto (1993) turns this into four things that can go right or wrong. Say that your grandfather has stopped cooking for himself." },
        { table: { head: ["Part of care", "Done well", "Gone wrong"], rows: [["Attention", "You notice that the fridge is empty", "\"He'd say if something was up\""], ["Responsibility", "You see to it that somebody goes", "\"Someone ought to do something\""], ["Competence", "You bring food that he can eat", "You bring a curry he can't chew"], ["Responsiveness", "You see that he hates being fed, so you cook together", "You are hurt that he isn't grateful"]] } },
        { list: ["A warm feeling gets you as far as row one, if that.", "And look at row three. In care ethics, meaning well and doing it badly is still a failure of care."] },
        { concepts: ["care-ethics"] }
      ] },
      { t: "The case", blocks: [
        { h: "Jake, Amy and the chemist" },
        { p: "Carol Gilligan (1982) looked again at how children had been marked on a famous puzzle, set by Lawrence Kohlberg. Heinz's wife is very ill. A chemist has the medicine, at a price that Heinz can't pay. Should Heinz steal it? Two eleven-year-olds answer." },
        { table: { head: ["", "Jake", "Amy"], rows: [["What he or she sees", "A clash of rules: life against property", "People who are tied to one another, and a chemist who isn't listening"], ["The answer", "Steal it. A life matters more than money", "Don't. If he went to prison, who would look after her? Go back and talk to the chemist"], ["What is still needed", "The right order of the rules", "A way for all of them to go on"]] } },
        { list: ["On Kohlberg's scale, Amy looked less grown-up. She didn't seem to have seen the point of the puzzle.", "Gilligan's reply: she saw a different point. Jake solves a sum with people in it. Amy asks what will become of the people.", "She called it a different voice, and said that the scale had been built to hear only one."] },
        { evidence: { tag: "debated", t: "Is it a woman's voice?", body: "Gilligan linked the voice of care with women. When many studies were put together, women did use care reasoning a little more, and men justice reasoning a little more. Both gaps were small. The results gave little support to the idea that care is mostly a woman's way of thinking, and justice mostly a man's.", src: "Gilligan 1982; the studies put together by Jaffee & Hyde 2000" } },
        { h: "What people think we owe our own" },
        { evidence: { tag: "debated", t: "Near ones first, but not always", body: "One team's studies so far. In short stories, somebody who helped a stranger was judged a better person than somebody who helped a relative. But when there was a choice between the two, choosing the stranger looked worse. This turned round when the helper's job was to treat everyone alike. It shows what people think, and not that they are right.", src: "McManus, Kleiman-Weiner & Young 2020" } }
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

  /* ================= P1.20 Do animals count? ================= */
  C({ id: "moral-status", name: "Moral status", lesson: "P1.20", gist: "To have it is to matter for your own sake, so that you can be wronged.",
    keyPoints: ["A being with moral status matters for its own sake, not only for its use to others", "If it has it, you can wrong that very being, and not only its owner", "Suggested grounds: being able to suffer, having a life of your own, reason, or being human", "Each ground lets somebody in and leaves somebody out", "Having some status needn't mean having the same as everybody else"],
    cards: [["What does it mean to have moral status?", "To matter for your own sake. If you are hurt, you are the one who is wronged, and not just your owner or your friends."],
      ["Breaking a vase and kicking a cat: what does moral status say is different?", "The vase isn't wronged, only its owner is. If the cat has moral status, the cat itself is wronged."],
      ["Name three things that could give a being moral status.", "Any three of these: being able to suffer, having a life that goes well or badly for you, being able to reason, being human."]],
    links: [{ to: "speciesism", type: "is argued over in" }, { to: "humanity-formula", type: "is limited to reason by" }, { to: "rights-as-limits", type: "decides who has" }, { to: "consequentialism", type: "decides who is counted by" }] });
  C({ id: "speciesism", name: "Speciesism", lesson: "P1.20", gist: "Counting a being's interests for less just because of its species.",
    keyPoints: ["It gives less weight to an interest because of the species of whoever has it", "The word was made up to compare it with racism and sexism", "Singer asks for equal weight for equal interests, not for the same treatment", "A difference that really matters, such as what a being can feel, isn't speciesism", "Critics say that siding with your own kind isn't always a prejudice"],
    cards: [["What is speciesism?", "Giving a being's interests less weight simply because of the species it belongs to."],
      ["Does Singer say that animals and people should be treated the same?", "No. He says that equal interests should get equal weight. A pig has no interest in voting, but it has one in not being hurt."],
      ["How do Singer and Regan differ about animals?", "Singer weighs animals' interests along with everyone's. Regan gives them rights, which no total can override.", "distinction"]],
    links: [{ to: "moral-status", type: "is a mistake about, for Singer" }, { to: "consequentialism", type: "comes out of" }, { to: "argument-by-analogy", type: "is argued by" }] });
  R("moral-status", {
    explain: { q: "Explain to a friend what it means to have moral status, and two rival ideas about what gives it to you." },
    evaluate: judge("A museum owns a robot dog. It whimpers when it is kicked, because it was built to. A boy kicks it again and again, for fun. \"It can't feel anything,\" he says. \"So nobody is being wronged.\"",
      "Is the boy right that nobody is wronged?",
      "Takes a side, and says what you need in order to be wronged",
      "Gives the best point for the other side",
      "Names something you could learn about the robot, or the boy, that would change your answer") });
  R("speciesism", {
    explain: { q: "Explain to a friend what Singer means by equal weight for equal interests, and why it isn't the same as equal treatment." } });
  L({ id: "P1.20", n: 3, unit: "P1.U3", title: "Do animals count?", kind: "contested",
    can: "Say what might make a being matter for its own sake, and take a position on whether animals do.",
    concepts: ["moral-status", "speciesism"], main: "moral-status", sittings: [2],
    prompt: { q: "Does an animal's pain matter as much as the same pain in a human being?", options: ["Yes: pain is pain, whoever feels it", "It matters, but less than ours does", "Animals have rights, so weighing isn't the point", "It matters only because of what cruelty does to us"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren gives half his sausage roll to Biscuit, who is a dog. \"Who's a good boy?\" Kurenai watches it go down. \"What did the pig do wrong?\" Ren looks at the other half. \"…It wasn't called Biscuit?\"" },
        { vote: { q: "What is the real difference between Biscuit and the pig?", options: ["None that matters", "We have a tie to Biscuit, and not to the pig", "Neither counts the way a person does", "I've never thought about it"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Who can be wronged?" },
        { p: "Kick a friend's bicycle and you wrong your friend. Kick her cat, and whom have you wronged? If your answer includes the cat, you think that the cat has moral status: it matters for its own sake." },
        { p: "So what gives a being that? Jeremy Bentham put his answer in a footnote, in 1789:" },
        { callout: { t: "Bentham on where to draw the line", body: "\"the question is not, Can they reason? nor, Can they talk? but, Can they suffer?\" (Bentham, An Introduction to the Principles of Morals and Legislation, 1789, ch. XVII, note)" } },
        { h: "Singer: equal weight" },
        { std: { premises: ["If two pains are equal, they matter equally, whoever has them.", "Many animals can feel pain."], conclusion: "An animal's pain matters as much as an equal pain in a human being." } },
        { list: ["Peter Singer (1975) doesn't ask for equal treatment. A pig has no use for a vote.", "He asks for equal weight for equal interests. And one act can hurt two beings unequally: a slap that a horse shrugs off would badly hurt a baby.", "To count a pain for less because of its owner's species is speciesism. Richard Ryder made up the word in 1970, to sound like racism and sexism."] },
        { h: "Regan: rights" },
        { p: "Tom Regan (1983) thinks that weighing is the wrong idea from the start. Some animals want things, remember, and expect. Their lives go well or badly for them. He calls them subjects of a life, and says that no such being may be treated as a mere tool, whatever the total." },
        { concepts: ["moral-status", "speciesism"] }
      ] },
      { t: "The case", blocks: [
        { h: "A farm with a choice" },
        { p: "An invented farm keeps 1,000 hens in small cages. It could give them a barn to walk about in. Eggs would cost each customer a little more." },
        { table: { head: ["Who", "What they look at", "What they say"], rows: [["Singer", "The hens' suffering and the customers' pennies, on one scale", "Build the barn, at the very least. The hens lose far more in the cages than anybody gains"], ["Regan", "Whether the hens are being used as tools", "A bigger room doesn't answer that. If they are subjects of a life, ask whether to farm them at all"], ["Kant", "What we owe to people", "Hens can't be wronged. But cruelty to animals makes us harder on one another, so build it for our sake"], ["Someone who puts humans first", "Humans' needs, and then the hens'", "Build the barn: they do suffer. But feeding people comes first"]] } },
        { list: ["Three of the four want the barn. They want it for different reasons, and the reasons part company at the next question.", "How far down does \"subject of a life\" go? Regan was surest about grown mammals. Hens, fish and bees are harder.", "Here the facts matter as well. What a hen can feel is a question for science."] },
        { h: "Do we learn to put humans first?" },
        { evidence: { tag: "debated", t: "Children draw the line lower than adults", body: "Mostly one team's studies so far. Children of 5 to 9 and adults were asked whom to save: some people, or some dogs or pigs. The children were less ready to put humans first. Many of them saved several dogs over one person, which few adults did. The studies were done in the United States. Putting humans first so firmly may be something that we pick up as we grow. That doesn't show whether it is a prejudice or a piece of wisdom.", src: "Wilks, Caviola, Kahane & Bloom 2021" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case for humans first" },
        { list: ["Rights live among beings who can make claims and be held to duties. A lion does no wrong to a zebra. Carl Cohen (1986) thinks that animals can suffer, and that we owe them kindness, but that rights belong to our kind of being.", "People can have long plans, promises and regrets. So, it is said, more can be taken from them.", "Bernard Williams (2006) asks why we need a reason from outside the human point of view. Caring first for our own kind needn't be a prejudice like racism. And it is no licence for cruelty."] },
        { h: "The best case for animals" },
        { list: ["A newborn baby can't reason, promise or claim. Nobody thinks that her pain counts for less. So reason can't be what makes pain matter.", "\"But she belongs to a reasoning kind.\" Why should you be judged by what others of your kind can do, and not by how things are for you?", "\"We are on our own side\" has been said before, by people who drew the \"we\" more tightly. What makes this line different?"] },
        { h: "And in between" },
        { p: "Many people think that animals matter for their own sake, but less than we do. It is a comfortable place to stand. It owes two answers: how much less, and why?" },
        { callout: { t: "Where they really disagree", body: "Everyone on this page is against cruelty. They disagree about whom it wrongs, and about what may be weighed against it. Notice which of your own habits your answer would touch. That is a reason to check it twice, whichever way it goes." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does Singer ask us to give animals?", options: ["The same rights that people have in law", "Equal weight for interests that are equal", "The same treatment, whatever they are like"], a: 1,
        why: ["He argues from interests, and doesn't rest his case on rights.", "A pain counts for as much as an equal pain, whoever has it.", "Different beings need different things. A pig has no use for a school."] },
      { q: "How would Regan object to Singer, although both are on the animals' side?", options: ["Rights shouldn't depend on how the total comes out", "Pain in an animal is never as bad as pain in a person", "Only beings that can reason have any value at all"], a: 0,
        why: ["If the total ever favoured using an animal as a tool, Singer would have to allow it. Regan won't.", "Neither of them says so.", "He says the opposite. Having a life of your own is enough, whether or not you can reason like a grown human being."] },
      { q: "Apply · A boy breaks a stranger's drone, and pulls a crab about by its claw. \"The drone cost more,\" he says, \"so that's worse.\" What does he leave out, if crabs have moral status?", options: ["That the crab may well have belonged to somebody as well", "That a wild crab can be harder to replace than a drone is", "That the crab may itself be wronged, and a drone can't"], a: 2, apply: true, concept: "moral-status",
        why: ["That would make its owner the one who is wronged. Moral status is about the crab.", "That is still about its worth to other people.", "Price measures what a thing is worth to us. Moral status asks whether there is somebody there to be wronged."] },
      { q: "Apply · Which of these reasons for not letting a dog into a theatre is speciesism, as Singer uses the word?", options: ["\"Its fear of the noise doesn't matter. It's a dog.\"", "\"It would bark, and nobody would hear the play.\"", "\"It wouldn't enjoy a play, so it isn't missing out.\""], a: 0, apply: true, concept: "speciesism",
        why: ["An interest is set aside only because of the species of the one who has it.", "A crying baby would be asked to leave too. The reason is the noise.", "This looks at what the dog's interests are. That is just what Singer asks for."] },
      { q: "\"Only beings that can reason have moral status.\" Why is a newborn baby a problem for this?", options: ["She can reason already, but nobody has managed to test it", "Her parents would never agree to such a principle", "She can't reason yet, and we're sure that she counts"], a: 2,
        why: ["Nobody needs to claim that. The puzzle is that she can't, and still counts.", "That is true, and it isn't the point. The principle has to be right, not popular.", "It is a counter-case. Either the principle must be mended, or it has to say something very hard to believe."] }
    ],
    stories: "Write a scene from the side of somebody who isn't being counted, and knows it. Keep the villain polite. The most chilling line is a kind one: \"Oh, they don't mind.\"",
    ref: "Moral status: mattering for your own sake. Singer: equal interests, equal weight (not equal treatment); less weight because of species is speciesism. Regan: a subject of a life has rights, whatever the total. Replies: rights belong to our kind (Cohen); siding with humans isn't mere prejudice (Williams).",
    dialogue: { id: "P1.20", title: "Only a mouse", start: "a",
      nodes: {
        a: q("ren", "thinking", "There's a mouse in our kitchen. We've got a trap. It's only a mouse… isn't it?", [
          c("Only a mouse. People matter more.", ["only", "people", "matter"], "b1", "You put people first."),
          c("It can suffer. So it counts.", ["suffer", "counts"], "b2", "You began with the fact that it can suffer."),
          c("Can't you just let it out?", ["let", "out"], "b3", "You looked for a way in which nobody is hurt.")],
          c("", [], "b1", "You thought about the mouse in your own way.")),
        b1: q("kurenai", "curious", "More than a mouse. Would you hurt one for fun, then?", [
          c("No. So it counts for something.", ["something", "counts"], "c", "You found that \"less\" doesn't mean \"nothing\"."),
          c("No, but only because it would make me cruel.", ["cruel", "make me"], "c", "You said, as Kant does, that cruelty harms the one who is cruel.")],
          c("", [], "c", "You tested what \"more\" means.")),
        b2: q("kurenai", "curious", "As much as you count?", [
          c("Its pain does, if it's the same pain.", ["same", "pain"], "c", "You gave equal weight to equal pain."),
          c("No. Less than me, but not nothing.", ["less", "nothing"], "c", "You gave it some weight, but not as much as your own.")],
          c("", [], "c", "You asked how much a mouse counts.")),
        b3: q("ren", "amused", "We did. It was back before I'd shut the door. What now?", [
          c("Block the hole it comes in by.", ["block", "hole"], "c", "You kept looking for the way that hurts nobody."),
          c("Then a trap, but one that's quick.", ["trap", "quick"], "c", "You allowed the trap, and minded how much it hurts.")],
          c("", [], "c", "You kept trying after the easy answer failed.")),
        c: q("kurenai", "thinking", "Now a newborn baby. She can't reason or talk, and neither can the mouse. Does she count for more?", [
          c("Yes. She's one of us.", ["us", "one of"], "e1", "You said that being one of us is reason enough."),
          c("Yes. Think of what she will become.", ["become", "will"], "e2", "You pointed to the life that is ahead of her."),
          c("Equal pain counts equally. A life is another matter.", ["equal", "life"], "e3", "You split two questions: whose pain, and whose life.")],
          c("", [], "e1", "You put the mouse beside a baby.")),
        e1: end("kurenai", "thinking", "Williams would stand beside you. Singer would ask who else has said \"one of us\", and whom they left outside. You'll need an answer for him."),
        e2: end("ren", "thinking", "So it's about what's still to come. Then what about someone very old? …I'm not asking the mouse."),
        e3: end("kurenai", "pleased", "That's a careful line, and Singer draws one much like it. Now you have to say what makes a life count for more. Take your time.")
      } }
  });

  /* ================= P1.21 How much should you give? ================= */
  C({ id: "demandingness", name: "Demandingness", lesson: "P1.21", gist: "The worry that a moral theory asks for more than anyone could owe.",
    keyPoints: ["It objects that a theory asks for too much of your time, money or life", "The pond principle can be used again and again, so the cost keeps growing", "Some limit it with a fair share, others by letting you give your own life extra weight", "The reply: \"it's hard\" doesn't show that it's false", "It is about what is owed, not about what would be admirable"],
    cards: [["What is the demandingness objection?", "A theory that asks for so much, again and again, must be wrong about what we owe."],
      ["What does a fair-share view say about how much you should give?", "Give what would be enough if everyone did their part. You needn't make up for the people who don't."],
      ["Why isn't \"that would be very hard\" enough to refute a duty?", "Being hard and being false are different things. You also need a reason to think that morality leaves room for your own life."]],
    links: [{ to: "acts-and-omissions", type: "depends partly on" }, { to: "consequentialism", type: "is a complaint about" }, { to: "integrity-objection", type: "is close to" }, { to: "care-ethics", type: "is answered in one way by" }] });
  C({ id: "acts-and-omissions", name: "Acts and omissions", lesson: "P1.21", gist: "Doing harm, or letting it happen: is one worse than the other?",
    keyPoints: ["An act does the harm; an omission lets it happen", "Many people think that doing harm is worse than letting the same harm happen", "In real cases other things differ too: what you meant, how sure it was, what helping would cost", "To test it, compare two cases that are alike in everything else", "Even if it is worse to do harm, letting it happen can still be very wrong"],
    cards: [["What is the difference between an act and an omission?", "With an act you bring the harm about. With an omission you let it happen when you could have stopped it."],
      ["How can you test whether doing harm is worse than letting it happen?", "Compare two cases that match in everything else: the same aim, the same knowledge, the same harm, the same cost to you."],
      ["If doing harm is worse than allowing it, does that excuse standing by?", "No. It could still be very wrong to stand by. \"Not as bad as\" doesn't mean \"all right\"."]],
    links: [{ to: "demandingness", type: "helps to limit" }, { to: "rights-as-limits", type: "lies behind" }, { to: "consequentialism", type: "is denied by" }, { to: "argument-by-analogy", type: "is tested by" }] });
  R("demandingness", {
    explain: { q: "Explain to a friend why some people think that Singer's principle asks too much, and how somebody could defend it." } });
  R("acts-and-omissions", {
    explain: { q: "Explain to a friend the difference between doing harm and letting it happen, and how you could test whether it matters." },
    evaluate: judge("A shop gives Lena £20 too much in change. She notices, and says nothing. Her friend Max takes £20 out of the same shop's till. \"We're both £20 up, and they're £20 down,\" says Max. \"So you're no better than me.\"",
      "Is Max right?",
      "Takes a side, and says whether taking and keeping quiet are different here",
      "Gives the best point for the other side",
      "Changes one detail so that your answer would change too") });
  L({ id: "P1.21", n: 4, unit: "P1.U3", title: "How much should you give?", kind: "contested",
    can: "Follow Singer from the pond to the other side of the world, and say where you would stop, and why.",
    concepts: ["demandingness", "acts-and-omissions"], main: "demandingness", sittings: [2],
    prompt: { q: "How much does a person who has plenty owe to strangers in serious need?", options: ["Keep giving until it costs something that matters nearly as much", "A fair share: what would be enough if everyone gave", "Something real, but your own life may come first", "Nothing is owed: giving is kind, and not a duty"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"A small child is stuck in a shallow pond, and there's no one else about,\" says Kurenai. \"You're wearing new shoes.\" \"I go in,\" says Ren. \"Obviously.\" \"The shoes cost £60.\" \"Who cares about shoes?\" \"Good. Now, there's a child a long way off, whom £60 would help just as much.\" Ren looks down at his shoes." },
        { vote: { q: "Is it as wrong to do nothing about the child far away?", options: ["Yes: far away is only far away", "No: the pond is different", "It's wrong, but not as wrong"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Singer's argument" },
        { p: "Peter Singer used a pond like this one in 1972. Written out, his argument looks like this." },
        { std: { premises: ["If you can stop something bad from happening without giving up anything that matters nearly as much, you ought to.", "Hunger, and illness that could be prevented, are very bad.", "Many of us could stop some of it, by giving up things that matter far less."], conclusion: "We ought to give. It isn't a kind extra, and it is wrong not to." } },
        { list: ["Look at what is missing. It says nothing about how near the child is, or how many others could help.", "It is strong. It goes on asking until giving more would cost you something that matters nearly as much.", "Singer offers a weaker version too: give until it costs you something that matters morally at all. Even that would change a great many lives."] },
        { h: "Doing and letting happen" },
        { p: "\"I didn't put her in the pond.\" Quite true. You would only be letting something happen. Many people feel that doing harm is worse than failing to stop it. Is it? To find out, keep everything else the same:" },
        { list: ["Act: Ravi hides his rival's running shoes, so that he will win the race.", "Omission: Ravi sees a cleaner about to throw them away by mistake. He says nothing, so that he will win the race."] },
        { p: "It is the same aim, the same missing shoes and the same race. If the two seem equally bad to you, then the bare difference between doing and letting may weigh very little. James Rachels (1975) argued with a pair of this kind." },
        { concepts: ["demandingness", "acts-and-omissions"] }
      ] },
      { t: "The case", blocks: [
        { h: "Is the pond like the world?" },
        { p: "Singer's argument is an analogy as well. So attack it as you have learned to: find a difference, and then ask whether it matters." },
        { table: { head: ["In the pond…", "Far away…", "Does it matter?"], rows: [["She is in front of you", "You will never meet him", "It changes how you feel. Does it change what he needs?"], ["You are the only one there", "Millions could help", "If ten people stood round the pond doing nothing, might you leave too?"], ["You can see that it works", "You must trust somebody else to do it", "A real difference. It is a question of fact, and you can look into it"], ["It happens once", "It never stops", "This is the one that bites"]] } },
        { h: "A pond every week" },
        { p: "Suppose that there is a pond on your way every Monday, and a £60 pair of shoes each time. That comes to £3,120 in a year. When may you walk past? If your answer is \"never\", you have accepted Singer's strong principle. If it is \"at some point\", you need to say what the point is." },
        { h: "What people feel" },
        { evidence: { tag: "robust", t: "Doing seems worse than letting", body: "A review put 21 samples together. On average, people judged harm done by an act as worse than the same harm let happen. How large the gap is stays unsure, since different checks for missing studies disagreed. The review tells you what people judge, and not whether they should.", src: "Yeung, Yay & Feldman 2022" } },
        { evidence: { tag: "failed", t: "One face or a million?", body: "A well-known study found that people gave more to one named child than to a cause described in numbers. A later test, with its plan fixed beforehand and made-up gifts in place of real ones, found no such effect. An earlier pooling of many experiments had found only a very small one. So don't lean on \"we only care when there's a face\" as if it were settled.", src: "Small, Loewenstein & Slovic 2007; Lee & Feeley 2016; Maier, Wong & Feldman 2023" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case that it asks too much" },
        { list: ["Follow the principle, and there is always one more pond. Your music, your friends and your spare evenings all have to go.", "Susan Wolf (1982) pictures somebody who is as good as can be in every hour of the day. She isn't sure that we should want to be that person, or to have him for a friend.", "Samuel Scheffler (1982) thinks that you may give your own life and plans extra weight. You may do the best thing. You needn't always.", "Liam Murphy (2000) asks for a fair share. Why should I do more because others do less?"] },
        { h: "The best case for Singer" },
        { list: ["\"It's hard\" isn't the same as \"it's false\". Freeing the people they held would have cost slave owners a great deal. They owed it all the same.", "Who is asking too much? Think of what doing nothing asks of the child.", "Fair shares sound fine until somebody else walks off. There are two children in the pond, and the other passer-by has gone home. You have done your half. Do you leave?"] },
        { h: "And in between" },
        { p: "Perhaps you owe a good deal, but not everything. That is the view that most people live by. The work is in saying how much, for a reason that isn't simply \"what I give now\"." },
        { callout: { t: "This isn't about your pocket money", body: "The question is what is owed by somebody who has plenty. You may not be that person now. It isn't advice about money, either. Time and attention can be given too, and the same puzzle comes with them." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is the pond doing in Singer's argument?", options: ["It is a clear case, from which he argues to a less clear one", "It shows that most people would refuse to help a stranger", "It shows that one child near you matters more than one far off"], a: 0,
        why: ["We all agree about the pond. He then says that distance changes nothing that matters.", "It relies on the opposite. Nearly everybody says that they would go in.", "That is what he argues against."] },
      { q: "\"Even if you gave a lot, Singer's principle could ask for more next week.\" Which objection is this?", options: ["That giving rarely does any good", "That distance matters", "That it is too demanding"], a: 2,
        why: ["That would be a point about facts. This one grants that the giving works.", "Nothing here is about near and far.", "The principle can be used again each time, and it sets no limit of its own until the cost is very high."] },
      { q: "Apply · Ten neighbours agree to clear an old man's path of snow. Only Bo and Tess turn up. Bo clears one tenth of it and goes home. \"That was my part.\" Whose view is he using?", options: ["Singer's: help until the cost gets close to the good", "Murphy's: do what would be enough if all did theirs", "Wolf's: don't try to be as good as anyone could be"], a: 1, apply: true, concept: "demandingness",
        why: ["Singer would ask what another ten minutes would cost Bo, and what they would do for the old man.", "He did a fair share, and doesn't think that he must make up for the eight who stayed at home. Does it satisfy you?", "Wolf's worry is about a whole life given up to being good. This is ten minutes with a shovel."] },
      { q: "Apply · Bea paints Jon's chair just before he sits down. On another day, Ada sees him about to sit on wet paint, and says nothing. Each of them wants his coat to be ruined, and it is. Who thinks that the two are equally bad?", options: ["Someone who thinks that only what you do can be wrong", "Someone who thinks that letting is as bad as doing", "Someone who thinks that doing harm is always worse"], a: 1, apply: true, concept: "acts-and-omissions",
        why: ["For him Bea did wrong, and Ada did nothing at all. That isn't equal.", "They had the same aim, and the coat is ruined either way. One acted and one kept quiet, and on this view that alone makes no difference.", "For her, Bea is worse, because she brought it about."] },
      { q: "Why does Ravi want to win the race in both of the stories about the shoes?", options: ["So that only the act and the omission differ", "So that we can see he is a bad sort of person", "So that the race seems worth the trouble to him"], a: 0,
        why: ["If the aim changed as well, you couldn't tell which difference was moving your verdict.", "He is, but that isn't what the pair is for.", "The story doesn't need that. The two cases have to match."] }
    ],
    stories: "Give a decent character one more request, and then another. Don't make any of them unreasonable. The reader should be able to feel the exact page on which she stops opening the door.",
    ref: "Singer (1972): if you can stop something bad without giving up anything nearly as important, you ought to. Distance and other people don't change that. Too demanding? Your own life may get extra weight (Scheffler); a fair share is enough (Murphy). Doing or letting: test it with matched cases.",
    dialogue: { id: "P1.21", title: "The second pond", start: "a",
      nodes: {
        a: q("ren", "serious", "All right, I go into the pond. Everyone does. But I'm not a bad person for buying a sandwich while somebody far away is hungry. Am I?", [
          c("No. You didn't make them hungry.", ["make", "didnt"], "b1", "You said that he hadn't caused the harm."),
          c("Singer would say it's wrong.", ["singer", "wrong"], "b2", "You put Singer's answer to him."),
          c("The sandwich is fine. The tenth coat isn't.", ["sandwich", "coat", "tenth"], "b3", "You looked for a line between a sandwich and a tenth coat.")],
          c("", [], "b1", "You answered Ren's worry in your own way.")),
        b1: q("kurenai", "curious", "He didn't put the child in the pond, either.", [
          c("True. So that can't be the difference.", ["true", "cant", "difference"], "c", "You saw that he hadn't caused the pond either."),
          c("At the pond he's the only one who can help.", ["only", "help", "can"], "c", "You said that at the pond there is nobody else.")],
          c("", [], "c", "You compared causing harm with not stopping it.")),
        b2: q("ren", "sceptical", "So I skip lunch. And then dinner?", [
          c("No. You need to eat in order to help.", ["need", "eat"], "c", "You said that Singer's sum has to keep the helper on his feet."),
          c("That's where I stop following him.", ["stop", "follow"], "c", "You left Singer at the point where it takes your dinner.")],
          c("", [], "c", "You asked how far Singer would go.")),
        b3: q("kurenai", "thinking", "And the second coat? The fourth?", [
          c("The line is blurred, but it's there.", ["blur", "line"], "c", "You said that a blurred line is still a line."),
          c("I'd rather ask what a fair share is.", ["fair", "share"], "c", "You changed the question to what a fair share would be.")],
          c("", [], "c", "You tried to say where the line falls.")),
        c: q("kurenai", "thinking", "Two children in the pond now, and two of you on the bank. You bring one out. The other person walks away. Is your part done?", [
          c("No. I go back in.", ["back", "go"], "e1", "You went back in for the second child."),
          c("I go back, but he has wronged me too.", ["wronged", "me too", "he has"], "e2", "You went back in, and said that he had wronged you as well."),
          c("Yes, and the blame is his.", ["blame", "his"], "e3", "You held that your share was done.")],
          c("", [], "e1", "You thought about the other person on the bank.")),
        e1: end("kurenai", "pleased", "Then \"a fair share\" wasn't your limit after all. Something else is. What is it? That's the hard part of this lesson, and you've found it."),
        e2: end("ren", "conceding", "Yes. That's it. I'd go back in, and I'd be furious. Both of those can be true."),
        e3: end("kurenai", "thinking", "It holds together, I'll grant you that. But say it again while you are looking at the pond. If it still sounds right, you have your view.")
      } }
  });

  /* ================= P1.22 When duties pull apart ================= */
  C({ id: "prima-facie-duty", name: "Prima facie duty", lesson: "P1.22", gist: "A real pull towards an act, which wins unless something weightier pulls the other way.",
    keyPoints: ["It is a real moral reason to do something, and not yet the final answer", "There are several kinds, such as keeping promises, making amends, thanking, helping and not harming", "When they clash you must judge which is weightier here: no fixed order decides it", "The duty that loses doesn't vanish, so you may owe an apology or amends", "Ross was sure of the duties themselves, and much less sure of any one verdict"],
    cards: [["What is a prima facie duty, in Ross's sense?", "A real moral reason to do something. It settles what you should do, unless a weightier duty pulls the other way."],
      ["Prima facie duty and duty proper: what is the difference?", "A prima facie duty is one pull among several. Duty proper is what you ought to do once all the pulls have been weighed.", "distinction"],
      ["You rightly break a promise to help somebody in trouble. What does Ross say about the promise?", "It still counts. You did right, and you owe something to the person you let down."],
      ["According to Ross, how do you decide between two duties that clash?", "By judging which is weightier in this case. No rule ranks them for you, and you can get it wrong."]],
    links: [{ to: "absolute-duty", type: "contrasts with" }, { to: "consequentialism", type: "adds more duties to" }, { to: "phronesis", type: "needs" }, { to: "facts-and-values", type: "is applied after sorting" }] });
  R("prima-facie-duty", {
    evaluate: judge("Hana promised her team that she would play in the final. On the morning of the match her oldest friend rings. He has had bad news, and asks her to come. She goes to him, and the team loses. \"You were right to go,\" says the captain. \"And you still let us down.\"",
      "Can both of the captain's sentences be true?",
      "Takes a side, and says what happens to a duty that loses",
      "Gives the best point for the other side",
      "Names a change to the story that would make you say she should have played") });
  L({ id: "P1.22", n: 5, unit: "P1.U3", title: "When duties pull apart", kind: "explain",
    can: "Take a clash of duties, name what pulls each way, and say what is still owed after you have chosen.",
    concepts: ["prima-facie-duty"], main: "prima-facie-duty", sittings: [2],
    prompt: { q: "Explain to a friend what a prima facie duty is, and what happens to the one that loses." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren is forty minutes late. \"Mrs Adeyemi's shopping bag split, all down the hill,\" he says, out of breath. \"Oranges everywhere. I couldn't just leave her.\" \"Of course you couldn't,\" says Kurenai. \"You did the right thing.\" She moves an empty cup towards him. \"You still owe me a pot of tea.\"" },
        { vote: { q: "Ren did the right thing. Does he owe Kurenai anything?", options: ["No: right is right, so he owes nothing", "Yes: a sorry, at least", "Only if he had time to ring her"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "More than one thing matters" },
        { p: "Bentham has one duty: do the most good. Kant has one test, and thinks that some duties never bend. W. D. Ross (1930), the same man who translated your Aristotle, thought that both were too neat. Ordinary life has several duties in it, and they don't reduce to one." },
        { table: { head: ["Duty", "Because…"], rows: [["Keeping faith", "you promised, or let somebody rely on you"], ["Making amends", "you did somebody wrong"], ["Gratitude", "somebody did something for you"], ["Justice", "people should get what they deserve"], ["Helping", "you could make somebody's life better"], ["Improving yourself", "you could be wiser or better than you are"], ["Not harming", "somebody would be hurt by it"]] } },
        { p: "The first three look back, at what has already passed between you and somebody else. A theory that only looks ahead, at results, will miss them. He never claimed that the list was finished." },
        { h: "A pull, not yet a verdict" },
        { list: ["Each of these is a prima facie duty. If nothing else were in play, it would settle what you should do.", "Usually something else is. Then you weigh the pulls in this case. The one that comes out on top is your duty proper.", "The Latin means \"at first sight\". Ross admitted that the name misleads. The pull isn't an illusion that fades when you look closer. It is really there."] },
        { h: "What is left over" },
        { p: "Ren was right to stop for the oranges. His promise to be on time still pulled. It lost, and it left something behind: he owes Kurenai a word, and perhaps a pot of tea. If a broken promise simply vanished, there would be nothing to be sorry about." },
        { concepts: ["prima-facie-duty"] }
      ] },
      { t: "The case", blocks: [
        { h: "Nadia's Saturday" },
        { p: "Nadia promised Theo that she would help him to practise on Saturday. His audition is on Monday. Then her brother asks her to help him move house that same day. Last month he sat up all night to help her with her coursework. She also lent his bike to somebody, and it came back bent." },
        { table: { head: ["What pulls", "Towards", "How weighty is it here?"], rows: [["Keeping faith", "Theo", "Heavy. He has planned on it, and Monday won't move"], ["Gratitude", "Her brother", "Real, but it doesn't have to be paid back on Saturday"], ["Making amends", "Her brother", "Real. She could also do it by paying for the repair"], ["Helping", "Both", "Theo has nobody else. Her brother has two friends with a van"]] } },
        { h: "How to work it through" },
        { list: ["First, get the facts. Can the move wait until Sunday? If it can, there was never a clash.", "Next, name every pull, including the ones that you would rather forget. (The bike.)", "Then weigh them here, and not in general. A promise to meet for a chat weighs less than one that somebody has built a week on.", "Last, choose. And ask what the losing duty leaves you owing."] },
        { p: "She goes to Theo. She tells her brother so on Thursday, and not on Saturday morning. On Sunday she turns up with cake and unpacks boxes. The duties that lost have shaped how she did the right thing." },
        { h: "Where Ross parts from the others" },
        { p: "You have promised to do somebody a good turn. You could do very slightly more good by breaking the promise and helping somebody else. Counting results says: break it. Ross says that this isn't what we really think. The gain would have to be a good deal bigger. On the other side, he won't say that a promise can never be broken. A lift to hospital beats a lunch." }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"It's just a heap of duties\"" },
        { list: ["The complaint: why these seven? What makes all of them duties? A theory should explain its list, and not only recite it.", "Ross's reply: if there really are several things that matter, a theory with only one is tidy and wrong. We shouldn't bend what we know in order to make the theory neat."] },
        { h: "\"It doesn't tell me what to do\"" },
        { list: ["John Rawls (1971) thought that a view with no way of ranking its principles was only half finished. Two honest people can weigh the same case and disagree, and nothing here settles it.", "Ross grants a good part of that. He thinks that harming someone is generally worse than failing to help. Beyond a few rough guides of that kind, you have to look at the case and judge.", "Like Aristotle, he compares it to seeing. It can be trained, and it can be mistaken."] },
        { h: "\"Obvious to whom?\"" },
        { p: "Ross thought that anyone who grows up and reflects will see that a promise counts for something. Critics answer that what is obvious in one time and place may only be a habit there. How would you tell the two apart?" },
        { callout: { t: "A trap to look out for", body: "\"I had to weigh things up\" can be an honest report, or a way of doing what you wanted in the first place. One test: would you weigh them in the same way if you were the person being let down?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does Ross mean by calling promise-keeping a prima facie duty?", options: ["It only looks like a duty, until you think it over", "It is a duty that nothing could ever outweigh", "It really counts, but something may outweigh it"], a: 2,
        why: ["The Latin does suggest that, and Ross was sorry about it. He thinks that the pull is real.", "That would be an absolute duty. He is arguing against that.", "It would settle things if it stood alone. When it doesn't, it goes into the balance."] },
      { q: "Which of Ross's duties would somebody who counts only future results find hardest to explain?", options: ["Helping someone who is in need", "Making amends for a past wrong", "Not harming somebody who trusts you"], a: 1,
        why: ["That is easy for them. It makes things better.", "It rests on what has already happened. They can only say that amends lead to something good later.", "Harm is a bad result, so they can count it."] },
      { q: "Apply · Leo promised to meet a friend for a film. On the way he stops to help a lost four-year-old to find her mother, and misses the film. What would Ross say?", options: ["He was right to stop, and he owes his friend something", "He was right to stop, so his friend has no claim on him", "He was wrong to stop, because he had given his word"], a: 0, apply: true, concept: "prima-facie-duty",
        why: ["Helping was weightier here. The promise lost, but it didn't vanish: he owes an explanation, at the least.", "This treats the losing duty as if it had never been there.", "That makes the promise absolute. Hardly anything would then be allowed to interrupt a film."] },
      { q: "Apply · Mia is offered two jobs. \"My old boss trained me for nothing,\" she says, \"so that counts for something. But my new team have built their year on my word.\" What is she doing?", options: ["Working out which job would do most good overall", "Looking for a rule that anyone could follow here", "Weighing one kind of duty against another kind"], a: 2, apply: true, concept: "prima-facie-duty",
        why: ["Neither of her reasons is about future good. Both look back at what has passed between people.", "She may be able to find one. But she isn't testing a rule. She is comparing two pulls.", "Gratitude pulls one way and keeping faith the other. She takes both to be real."] },
      { q: "\"Ross gives no ranking, so his view is useless.\" Which reply would he be most likely to give?", options: ["You have missed the ranking, which is there in his list", "Life is like that, and a false order would be worse", "Any choice is as good as another once duties clash"], a: 1,
        why: ["The order of the list isn't a ranking. He says that no fixed order decides.", "He would rather have an honest account that leaves you to judge than a simple one that gets cases wrong.", "He thinks that some choices are wrong. It is hard to be sure which, and that is a different matter."] }
    ],
    stories: "Make your hero do the right thing, and let somebody be right to be hurt by it. No villain, no mistake: only an empty chair at a concert. Then write the apology that isn't a confession.",
    ref: "W. D. Ross (1930): several duties, not one. Keeping faith, amends, gratitude, justice, helping, self-improvement, not harming. Each is prima facie: a real pull. Weigh them in the case, and the weightiest is your duty proper. The loser still leaves something owed. The worry: no ranking.",
    dialogue: { id: "P1.22", title: "The borrowed book", start: "a",
      nodes: {
        a: q("ren", "conceding", "I promised you'd have your book back today. But I lent it to Sami. Her exam's tomorrow, and she's still on chapter nine.", [
          c("Then you promised something that wasn't yours to lend.", ["lend", "yours", "wasnt"], "b1", "You went back to the first wrong step, lending what wasn't his."),
          c("Let her keep it until tomorrow.", ["keep", "until", "tomorrow"], "b2", "You said that Sami's exam came first."),
          c("A promise is a promise. Get it back.", ["promise is", "get it", "back"], "b3", "You held him to the promise.")],
          c("", [], "b2", "You weighed the book for yourself.")),
        b1: q("kurenai", "pleased", "So he owes me for that as well. Does it change what he should do tonight?", [
          c("Yes. He has something to put right.", ["right", "yes"], "c", "You said that a past wrong adds a pull of its own."),
          c("No. Sami still needs it more.", ["sami", "needs", "more"], "c", "You said that Sami's need was still weightier.")],
          c("", [], "c", "You asked what a past wrong adds.")),
        b2: q("kurenai", "curious", "I had been looking forward to it. Does that count, or has it been cancelled?", [
          c("It counts. It just doesn't win.", ["counts", "win"], "c", "You said that her claim counted, even though it lost."),
          c("It's cancelled. The exam matters more.", ["cancel", "matters"], "c", "You said that the weightier duty cancels the other.")],
          c("", [], "c", "You thought about Kurenai's side of it.")),
        b3: q("ren", "surprised", "At nine at night? With the exam at nine in the morning?", [
          c("All right. What it costs her matters.", ["cost", "all right"], "c", "You let the cost to Sami into the balance."),
          c("Yes. She can use the library's copy.", ["library", "copy"], "c", "You looked for a fact that would take the clash away.")],
          c("", [], "c", "You pressed the promise, and looked at what it costs.")),
        c: q("kurenai", "thinking", "Say that Sami keeps it tonight, and that's the right choice. What does Ren do now?", [
          c("Tells you today, and brings it tomorrow.", ["tells", "tell", "brings"], "e1", "You said that he should tell her, and then put it right."),
          c("Nothing. He made the right choice.", ["nothing", "choice"], "e2", "You said that the right choice leaves nothing owing."),
          c("He stops lending things that aren't his.", ["stops", "lending"], "e3", "You looked ahead to the next promise.")],
          c("", [], "e1", "You asked what the right choice leaves behind.")),
        e1: end("kurenai", "pleased", "That is how you can tell that a promise was real. It lost, and it still has something to say. Ross would be content, and so am I."),
        e2: end("ren", "sceptical", "That would suit me. But if I'd turned up without the book and said nothing at all… I don't think she'd have moved the cup."),
        e3: end("kurenai", "pleased", "Wise. It's the clash you never walk into that is the easiest to weigh. I'd still like a message tonight.")
      } }
  });

  /* ================= P1.23 Who answers for a machine's choice? ================= */
  C({ id: "moral-responsibility", name: "Moral responsibility", lesson: "P1.23", gist: "Being somebody who can fairly be asked to answer for what was done.",
    keyPoints: ["Causing something isn't enough: a storm causes damage, and nobody blames it", "Two old tests: was it up to you, and did you know what you were doing?", "Not knowing is no excuse if you should have found out", "It can be shared among many people, and then each of them may point at the next", "Some say that machines that learn leave a gap, where nobody passes both tests"],
    cards: [["What are the two old tests for whether you are responsible for something?", "Control: was it up to you? Knowledge: did you know what you were doing, or should you have known?"],
      ["Causing a thing and being to blame for it: what is the difference?", "Causing means that it happened because of you. Blame also needs control and knowledge. A sleepwalker can cause a mess without being to blame.", "distinction"],
      ["When does \"I didn't know\" fail as an excuse?", "When you could and should have found out."],
      ["What is the \"responsibility gap\"?", "The claim that a machine that learns may do harm that no human being could control or foresee, so that nobody is to blame."]],
    links: [{ to: "acts-and-omissions", type: "covers both" }, { to: "habituation", type: "reaches back to" }, { to: "moral-status", type: "is different from" }, { to: "facts-and-values", type: "is settled partly by" }] });
  R("moral-responsibility", {
    explain: { q: "Explain to a friend the difference between causing something and being to blame for it." } });
  L({ id: "P1.23", n: 6, unit: "P1.U3", title: "Who answers for a machine's choice?", kind: "contested",
    can: "Say what makes somebody responsible, and take a position on who answers when a machine gets it wrong.",
    concepts: ["moral-responsibility"], main: "moral-responsibility", sittings: [2],
    prompt: { q: "A machine that learns makes a bad choice that nobody expected. Who is responsible?", options: ["The people who built it", "The people who chose to rely on it", "All of them, each for a part", "Sometimes nobody: there can be a gap"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren's birthday cake has gone to a house four streets away. The baker says that it was the app. The app's makers say that it teaches itself, and nobody knows why it does what it does. The app says that it is very sorry. \"It isn't,\" says Ren. \"It doesn't know what a cake is.\" \"So nobody did it,\" says Kurenai. \"Somebody ate it,\" says Ren." },
        { vote: { q: "Who should put this right?", options: ["The baker", "The people who made the app", "Both of them", "Nobody: it was bad luck"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "One word, three questions" },
        { p: "\"Who's responsible?\" can be asking three different things. Many quarrels are only a muddle between them." },
        { table: { head: ["The question", "What it asks", "A storm brings down your fence"], rows: [["Who caused it?", "What made it happen?", "The storm"], ["Who is to blame?", "Who did wrong here?", "Nobody. Unless you knew that the post was rotten"], ["Who puts it right?", "Whose job is it now?", "You, probably. It's your fence"]] } },
        { h: "Two old tests for blame" },
        { p: "Aristotle asks when somebody acts voluntarily, since that is when we praise and blame. It is when the act starts from you, and you know what you are doing:" },
        { callout: { t: "Nicomachean Ethics III.1, trans. W. D. Ross", body: "\"…the voluntary would seem to be that of which the moving principle is in the agent himself, he being aware of the particular circumstances of the action.\"" } },
        { list: ["Control: was it up to you? If somebody pushes you into a vase, it isn't you who broke it.", "Knowledge: did you know what you were doing? If the salt was in the sugar jar, you didn't mean to ruin the tea.", "But not every \"I didn't know\" will do. Aristotle notes that we punish a man \"for his very ignorance, if he is thought responsible for the ignorance\" (III.5). If the jar said \"SALT\", you should have looked."] },
        { h: "The gap" },
        { p: "Now take a machine that learns from examples. Nobody writes out what it will do. Andreas Matthias (2004) saw a problem coming:" },
        { std: { premises: ["You are to blame only for what you could control and foresee.", "Nobody can control or foresee everything that a learning machine will do."], conclusion: "For some of what it does, nobody is to blame." } },
        { concepts: ["moral-responsibility"] }
      ] },
      { t: "The case", blocks: [
        { h: "The last place on the trip" },
        { p: "An invented school lets a program choose who goes on a trip. It learned from ten years of teachers' choices. It turns down Rowan, and nobody can say why. Later it comes out that it was marking down pupils who had changed school. Ms Bell had approved its list: 200 names, in one hour." },
        { table: { head: ["Who", "Control?", "Could they have known?"], rows: [["The makers", "They chose how it learned, and what it was tested on", "Not about Rowan. But a test for unfair patterns was possible"], ["The head teacher", "She bought it, and could have said no", "She could have asked how it had been checked"], ["Ms Bell", "She could refuse a name, on paper", "In an hour she had 18 seconds for each one"], ["Teachers of the past", "They made the choices it learned from", "They never knew that it would copy them"], ["The program", "It produced the answer", "It doesn't know that there is a Rowan"]] } },
        { list: ["Nobody planned this, and nobody is quite in the clear. Helen Nissenbaum (1994) wrote about computers and \"many hands\": when so many people do a part, each can point at the next.", "Look at Ms Bell. She was there, so she looks like the one to blame. Madeleine Elish (2019) compares people in her place to the part of a car that is built to crumple. They take the blow, and the system is protected.", "\"A human checked it\" is a comfort only if the human had the time, the facts and the power to say no."] },
        { h: "Whom do people blame?" },
        { evidence: { tag: "debated", t: "The person or the machine?", body: "People read made-up stories about car crashes. In one set of studies, a human and a machine shared the driving. When both of them made a mistake, the machine got less of the blame than the human did. In another, the car was driven either by a person or by a machine, and the machine was blamed more for the same mistake. So the answer seems to depend on how the story is set up. None of this shows who deserves it.", src: "Awad and others 2020; Franklin, Awad & Lagnado 2021" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case that there is a gap" },
        { list: ["Blaming somebody who couldn't have known is unfair, however much we want a name.", "The makers can do everything well, and it may still surprise them. That is what learning means.", "It is honest to say that some harms have no culprit. We say it about storms."] },
        { h: "The best case that there isn't" },
        { list: ["You can't foresee which mistake it will make. You can foresee that it will make some. Letting it loose on people anyway is a choice, and somebody made it.", "Suppose that your dog does something new, and digs up the garden next door. You still go round and say sorry. Taking it on needn't mean that you were wicked.", "If \"nobody could have known\" always works, it pays not to look. A gap like that would be made on purpose."] },
        { h: "Why not the machine?" },
        { p: "P. F. Strawson (1962) tied blame to how we feel about one another: resentment, gratitude, forgiveness. They answer to somebody's good or ill will. You can be cross with an oven. Can you resent it? Could it be sorry?" },
        { p: "If one day a machine could understand a reason, care about it and answer for itself, then this would have to be asked again. Whether that could ever happen is disputed. Blaming today's machines has one clear result: it lets people off." },
        { callout: { t: "Where they really disagree", body: "Everyone agrees that somebody should help Rowan. They disagree about whether there is always somebody to blame, or whether we can owe a remedy with nobody at fault. Go back to the three questions. Which of them are you answering?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "A sleepwalker knocks over a lamp. Which is the fairest thing to say?", options: ["She caused it, but she isn't to blame for it", "She is to blame for it, because she caused it", "She didn't cause it, since she was asleep"], a: 0,
        why: ["It happened because of her. But it wasn't up to her, and she didn't know. (If she always leaves lamps by the stairs, ask again.)", "This runs two questions together. Blame needs control and knowledge as well.", "The lamp fell because she walked into it. Being asleep doesn't change what caused what."] },
      { q: "What does the argument for a responsibility gap say?", options: ["That machines will soon be able to answer for themselves", "That harm may be done which nobody could have foreseen", "That the makers of a machine have to answer for it all"], a: 1,
        why: ["It needn't say anything about that. It is about what the humans could control.", "If blame needs control and foresight, and nobody had them, then it seems that nobody is to blame.", "That is one way to close the gap. The argument says that it may be unfair."] },
      { q: "Apply · Kit's app waters the school greenhouse. It warned him twice that a sensor was broken. He was busy, and didn't open the messages. The seedlings die. \"I had no idea,\" he says. What is the best answer?", options: ["\"Then you aren't to blame: you have to know.\"", "\"Then it's the app's fault, and not yours.\"", "\"You could have known, and it was your job.\""], a: 2, apply: true, concept: "moral-responsibility",
        why: ["Knowledge is one of the tests. But not knowing excuses you only if you couldn't be expected to find out.", "The app did what it should have done: it told him. Nor can it answer for anything.", "The messages were there. He is responsible for not knowing, so his ignorance doesn't clear him."] },
      { q: "Apply · A shop's program flags customers as thieves. The guard must stop everyone it flags, and may not ask why. It is wrong about Ines. The shop dismisses the guard. What has gone wrong?", options: ["The blame was put where there was little control", "The guard was to blame, as he was the one who acted", "Nobody can be blamed, because a program chose her"], a: 0, apply: true, concept: "moral-responsibility",
        why: ["He was the nearest person, and the one with the least say. Those who wrote the rule and bought the program had far more.", "He did stop her. But he wasn't allowed to question it, and he couldn't know that it was wrong.", "People chose the program, and the rule about never asking why. That can be blamed."] },
      { q: "\"It's my dog, so I'll pay for your fence.\" What does this show about responsibility?", options: ["That an owner is always to blame for what a dog does", "That you can take on a harm without being to blame", "That a dog is able to be responsible for a fence"], a: 1,
        why: ["The speaker may have done nothing wrong. She is offering to put it right.", "Who is to blame and who puts it right are separate questions. She answers the second.", "The dog caused it. It can't answer for it, and nobody here says that it can."] }
    ],
    stories: "Let the machine be polite, and let it be nobody's fault. Then follow one person from desk to desk with the same question. The scene turns when somebody at last says \"that was me\", although it was only a part of it.",
    ref: "Three questions: who caused it, who is to blame, who puts it right? Blame needs control and knowledge, and \"I didn't know\" fails if you should have known. Learning machines: a gap (Matthias 2004), or people who chose to let them loose? Beware of blaming whoever stood nearest.",
    dialogue: { id: "P1.23", title: "The tulips", start: "a",
      nodes: {
        a: q("ren", "conceding", "I set our robot mower going, and went in to make toast. It found a gap in the hedge. It has mown Mrs Adeyemi's tulips.", [
          c("You switched it on. It's down to you.", ["switch", "down to you"], "b1", "You said that whoever switches it on answers for it."),
          c("The makers should have thought of hedges.", ["maker", "hedge", "thought"], "b2", "You looked to the makers."),
          c("It was an accident. Nobody's to blame.", ["accident", "nobody"], "b3", "You called it an accident, with nobody to blame.")],
          c("", [], "b3", "You gave your own account of the tulips.")),
        b1: q("kurenai", "curious", "Did he know that there was a gap in the hedge?", [
          c("No, but he could have looked.", ["looked", "could"], "c", "You said that he could have looked first."),
          c("No. Then it's hardly his fault.", ["hardly", "fault"], "c", "You eased the blame when you heard that he hadn't known.")],
          c("", [], "c", "You asked what he knew.")),
        b2: q("kurenai", "curious", "Page two of the booklet says, \"Check your hedges.\" Ren used it to prop up the toaster.", [
          c("Then it's mostly his doing.", ["mostly", "his"], "c", "The booklet moved the weight back to Ren."),
          c("Nobody reads those. They knew that too.", ["reads", "knew"], "c", "You said that the makers could have foreseen an unread booklet.")],
          c("", [], "c", "You shared it out between Ren and the makers.")),
        b3: q("ren", "thinking", "That's what I'd like to tell her. How do you think it will go?", [
          c("Badly. She's lost her tulips.", ["badly", "lost"], "c", "You saw that \"nobody's fault\" does nothing for Mrs Adeyemi."),
          c("Fine, if you say it kindly and help.", ["fine", "kindly", "help"], "c", "You kept \"no blame\", and added help.")],
          c("", [], "c", "You pictured telling her.")),
        c: q("kurenai", "thinking", "Say that nobody was careless at all. The hedge was whole when he looked. Who should be planting bulbs next autumn?", [
          c("Ren. It was his mower.", ["ren", "mower"], "e1", "You said that it falls to Ren, even with nobody at fault."),
          c("The makers. They earn money from it.", ["earn", "money", "makers"], "e2", "You said that whoever gains from the machine should carry the cost."),
          c("Nobody has to. It would be kind, though.", ["kind", "nobody has"], "e3", "You held that with no fault there is no debt, only kindness.")],
          c("", [], "e1", "You looked for who should put it right.")),
        e1: end("kurenai", "pleased", "So you can owe something without having done wrong. It's an old idea, and learning machines may need it more than anything else has."),
        e2: end("ren", "pleased", "I like this one. I'll plant the bulbs, and send them the bill. …I'll plant the bulbs."),
        e3: end("kurenai", "thinking", "It's clean, and it is fair to Ren. Now stand on the other side of the hedge, and see whether it still looks complete.")
      } }
  });

  /* ================= P1.24 Checkpoint: the argument you would defend ================= */
  L({ id: "P1.24", n: 7, unit: "P1.U3", title: "Checkpoint: the argument you would defend", kind: "checkpoint",
    can: "Build an argument about one real-looking case, meet the best case against it, and say where you stand.",
    concepts: [], main: null,
    pages: [
      { t: "The £900", blocks: [
        { h: "Friday, room 12" },
        { story: "The autumn fair made £900, and the committee has to spend it by five o'clock. \"Easy,\" says Ren. \"We give it to whoever needs it most.\" Kurenai lays three sheets of paper on the table. \"Then tell me who that is,\" she says. \"And tell them.\"" },
        { h: "The three sheets" },
        { table: { head: ["Who", "What the money would do", "What else we know"], rows: [
          ["The dog shelter", "Mend the roof before the winter", "In September the committee promised it the money. The shelter has already ordered the timber"],
          ["A health charity far away", "Pay for medicines for children the committee will never meet", "It says that £900 would reach a great many of them. Nobody has checked"],
          ["Mr Oduya, the caretaker", "Replace what he lost when his flat flooded", "He has unlocked the school at six every morning for nineteen years. He hasn't asked twice"]] } },
        { h: "What came out on Friday" },
        { list: [
          "Mr Oduya wrote to the fund three weeks ago. A free app sorts the committee's messages. It put his letter with the adverts, and nobody saw it.",
          "The app had warned them on its first day that it makes mistakes, and that somebody should look through what it throws out. Jude had set it up. He meant to look.",
          "On Tuesday Priti found the letter. She wants the money to go to the dogs, so she told nobody until today.",
          "The builder thinks that half of the roof could be mended for £450."] },
        { h: "What people are saying" },
        { list: [
          "\"They're only dogs.\"",
          "\"You can't walk past the man who opens the door for you.\"",
          "\"A child is a child, wherever she lives.\"",
          "\"We gave our word.\""] },
        { p: "You won't be marked on which sheet you choose. You have to give an argument that you would defend to the people on the other two." }
      ] }
    ]
  });
  M.checkpoint({ unit: "P1.U3", title: "Applied cases checkpoint · The £900",
    concepts: ["facts-and-values", "argument-by-analogy", "care-ethics", "moral-status", "speciesism", "demandingness", "acts-and-omissions", "prima-facie-duty", "moral-responsibility"],
    cards: ["facts-and-values:0", "argument-by-analogy:1", "care-ethics:0", "moral-status:0", "speciesism:1", "demandingness:1", "acts-and-omissions:1", "prima-facie-duty:0", "prima-facie-duty:2", "moral-responsibility:0", "moral-responsibility:2"],
    apply: [
      { q: "The committee is stuck. Which question could be settled this afternoon by finding something out?", options: ["Whether a promise should beat a greater need", "Whether a caretaker's need should matter more to them", "Whether the shelter could manage with half a roof"], a: 2, concept: "facts-and-values",
        why: ["Knowing more about the shelter won't tell you how much a promise weighs. That is a question of value.", "\"Matters more\" asks for reasons, not for a phone call.", "Ring the builder. If half would do, a good deal of the quarrel may melt away."] },
      { q: "\"Giving this to the charity is like posting it through a stranger's door and hoping,\" says Jude. Which reply attacks the analogy best?", options: ["\"A charity reports what it does. A stranger's door doesn't.\"", "\"A charity has got an office, and a stranger has got a letterbox.\"", "\"Plenty of people give to charities, so it must be all right.\""], a: 0, concept: "argument-by-analogy",
        why: ["The analogy works because you would never know what happened. If you can find out, its main point has gone.", "That is a difference, and nothing hangs on it.", "This leaves the analogy alone, and leans on what everybody does."] },
      { q: "\"You can't walk past the man who opens the door for you.\" How would a care ethicist fill out that thought?", options: ["He has earned it, as nineteen years is a very long time", "We are tied to him, and he has a need that we can meet", "If everyone helped their caretaker, more good would be done"], a: 1, concept: "care-ethics",
        why: ["That is about what he deserves. Ross would list it under gratitude or justice.", "It begins with the tie and the need. Next it asks what he would want, and how he would like to be helped.", "That is a sum about rules. It has no special place for him."] },
      { q: "Somebody says: \"If the dogs get wet, the only one wronged is the shelter's owner.\" What does that take for granted?", options: ["That a dog can't feel the cold as badly as we do", "That it is the owner who ought to mend the roof", "That dogs don't matter for their own sake"], a: 2, concept: "moral-status",
        why: ["It could grant that they feel it just as badly. It says that this wrongs nobody but the owner.", "It says nothing about who should pay.", "It gives them no moral status. A cold dog is then like a wet carpet: a loss to somebody else."] },
      { q: "Which of these remarks would Singer call speciesist?", options: ["\"Their cold nights count for less. They're only dogs.\"", "\"The flood has cost him more than the leak costs them.\"", "\"Dogs have thick coats, so they feel the cold less.\""], a: 0, concept: "speciesism",
        why: ["It marks the interest down because of the species, and gives no other reason.", "This compares what is at stake for each. It could be true, and it would matter.", "This is about how much they feel. If it is true, it is just the sort of difference that he thinks should count."] },
      { q: "\"Give the £900 to the charity,\" says Ola. \"Then run another fair next week, and the week after that.\" Which reply is the demandingness objection?", options: ["\"The charity might not spend the money at all well.\"", "\"No one can owe so much that she has no life left.\"", "\"We owe more to those we know than to strangers.\""], a: 1, concept: "demandingness",
        why: ["That is a worry about facts. It would go away if the charity were a good one.", "It grants that the giving does good, and says that there is a limit to what can be asked.", "That is about whom we owe, not about how much."] },
      { q: "Priti found the letter on Tuesday and said nothing. \"I didn't hide it,\" she says. \"I only didn't mention it.\" How could you test whether that makes a difference?", options: ["Ask whether most of the committee would have done what she did", "Ask whether Mr Oduya himself ever found out about what she did", "Picture her hiding it, with the same aim and the same result"], a: 2, concept: "acts-and-omissions",
        why: ["That tells you what is common. It doesn't tell you what is right.", "What he knows doesn't change what she did, or didn't do.", "Now only the act and the omission differ. If the two seem equally bad, \"I only didn't mention it\" won't help her much."] },
      { q: "They decide, for good reasons, to give it all to Mr Oduya. What would Ross say about the promise to the shelter?", options: ["It has gone, since something weightier has beaten it", "It still counts, so the shelter is owed something", "It shows that they were wrong, as a promise is binding"], a: 1, concept: "prima-facie-duty",
        why: ["It was outweighed. That doesn't mean that it was never there.", "An early phone call, an apology, some help with the timber: the losing duty shapes what they do next.", "For Ross a promise can be outweighed. He only says that it takes a good deal to do it."] },
      { q: "\"The app threw his letter out,\" says Jude, \"so it isn't my fault.\" What is the best answer?", options: ["\"You were told to check, and you could have.\"", "\"You set it up, so all of this is your fault.\"", "\"That's right: an app can't ever be blamed.\""], a: 0, concept: "moral-responsibility",
        why: ["He had been warned, and looking was up to him. Not knowing is no excuse if you should have found out.", "He has a part in it. But the app had warned the whole committee, and Priti later kept quiet.", "It's true that the app can't answer for anything. That doesn't clear Jude: it leaves the question with people."] },
      { q: "\"The rule is: always keep your word,\" says Ren. Which is the strongest counter-case for him to face?", options: ["A promise to a friend that was easy to keep, and that he kept", "A promise that he broke because he had simply forgotten it", "A promise to meet for lunch, when somebody needs a doctor"], a: 2, concept: "argument-by-analogy",
        why: ["His rule gets this one right. It is no test.", "The rule says that this was wrong, and most of us agree.", "His rule covers it, and tells him to go to lunch. Either he mends the rule, or he has to defend that."] }
    ],
    map: { claims: ["The committee should give the £900 to the shelter.", "It promised the money, and the shelter relied on that.", "Ordering timber on somebody's word is like buying a ticket on it.", "Mr Oduya's need is more urgent than a leaking roof.", "His flat has flooded already, and the winter hasn't reached the shelter yet.", "Dogs that are cold and wet matter for their own sake."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 5, j: "because", d: 1 }, { t: 3, j: "but", d: 1 }, { t: 4, j: "because", d: 2 }] },
    synthesis: { q: "What should the committee do with the £900? Give the argument that you would defend, in a few bullets. Which fact would you check first? Which duties pull apart, and what is owed to those who lose? What principle or analogy carries your answer, and which case troubles it most? Who answers for the lost letter? Finish with what would change your mind.",
      rubric: [
        { t: "Separates a fact that could be checked from a question about what matters", concept: "facts-and-values", rung: "Explain" },
        { t: "Names two duties that pull apart here, and says what is still owed to whoever loses", concept: "prima-facie-duty", rung: "Explain" },
        { t: "Gives a principle or an analogy, and says which feature of the case it rests on", concept: "argument-by-analogy", rung: "Explain" },
        { t: "Faces the case or objection that troubles your answer most, and mends it, accepts the cost or changes your mind", concept: "argument-by-analogy", rung: "Evaluate" },
        { t: "Says who should answer for the lost letter, and why that person and not only the app", concept: "moral-responsibility", rung: "Evaluate" },
        { t: "Says where you stand, whichever sheet that is, and names something that would change your mind", concept: "prima-facie-duty", rung: "Evaluate" }] }
  });

  M.spine();
})();

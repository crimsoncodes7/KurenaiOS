/* Kurenai OS — data/content/mind-p1d.js
   Mind · Philosophy · P1.U2, Consequences and duties: P1.14 to P1.17 (docs/mind-plan.md §2.1). AUTHORED and original.
   Kant's test, the lie at the door, the social contract and the unit's checkpoint, on F2's page contract and
   blocks (js/data/content/mind-f2.js says what each part is). Kant is quoted in T. K. Abbott's translation and
   Hobbes in his own English, both out of copyright and copied from the text; everything after 1930 is in our
   own words with its author, work and year. P1.16's four societies and their numbers are made up, and the page
   says so. */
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

  /* ================= P1.14 A rule for everyone ================= */
  C({ id: "universal-law", name: "The universal law test", lesson: "P1.14", gist: "Act only on a rule that you could want everyone to act on.",
    keyPoints: ["A maxim is the rule you are really acting on: what you do, when, and what for", "Ask whether everybody could act on it, and whether you could still want that", "A false promise fails, since nobody would believe promises any more", "It isn't about bad results: your plan needs others to keep the rule that you break", "Wrongdoing, for Kant, is making an exception of yourself"],
    cards: [["What is a maxim, for Kant?", "The rule you are really acting on: what you will do, when, and what for."],
      ["What does Kant's universal law test ask?", "Could everyone act on your maxim, and could you still want that? If not, don't act on it."],
      ["\"What if everyone did that?\" How do Kant and a rule utilitarian mean it differently?", "The rule utilitarian asks whether life would go worse. Kant asks whether your plan could work, or be wanted, as everybody's rule.", "distinction"]],
    links: [{ to: "good-will", type: "guides" }, { to: "humanity-formula", type: "another form of" }, { to: "rule-utilitarianism", type: "compare with" }, { to: "absolute-duty", type: "used to defend" }] });
  C({ id: "humanity-formula", name: "The humanity formula", lesson: "P1.14", gist: "Never treat a person only as a means: they have ends of their own.",
    keyPoints: ["Treat people always as ends, and never only as means", "To be an end is to have plans and reasons of your own", "Using somebody's help is fine, if they could agree to what is really going on", "Lying and forcing are ruled out, because nobody can agree to them", "It covers yourself as well as other people"],
    cards: [["What does Kant's humanity formula tell you to do?", "Treat people, yourself included, always as ends and never only as means."],
      ["Why isn't a bus passenger using the driver only as a means?", "The driver knows what is going on and has agreed to it. Her own plans are respected."],
      ["Why does a false promise use the other person only as a means?", "They can't agree to it, because they don't know what is really happening."]],
    links: [{ to: "universal-law", type: "another form of" }, { to: "rights-as-limits", type: "supports" }, { to: "consequentialism", type: "sets limits on" }] });
  R("universal-law", {
    evaluate: judge("The school keeps a study room open late, on one condition: tidy up when you leave. One night Idris is worn out, and leaves his mess. The cleaner comes at six anyway, and it takes her a minute. \"But if everyone did that, there'd be no room,\" says Mina. \"Everyone didn't,\" says Idris.",
      "Does Mina's point show that Idris did wrong?",
      "Takes a side, and says what \"if everyone did that\" does or doesn't prove",
      "Gives the best point for the other side",
      "Names a change to the story that would change your answer") });
  R("humanity-formula", {
    explain: { q: "Explain to a friend what it means to treat somebody only as a means, and why paying a plumber isn't doing that." },
    evaluate: judge("Priya wants to run the drama club. Kit has a lot of friends, so she asks him to lunch every day for a week. He enjoys the lunches, and she is good company. She doesn't tell him why she began.",
      "Is Priya using Kit?",
      "Takes a side, and says what would make it \"using\" him",
      "Gives the best point for the other side",
      "Says what she could do or say that would change your answer") });
  L({ id: "P1.14", n: 5, unit: "P1.U2", title: "A rule for everyone", kind: "explain",
    can: "Put a plan through Kant's two tests, and say why neither of them is about results.",
    concepts: ["universal-law", "humanity-formula"], main: "universal-law", sittings: [2],
    prompt: { q: "Explain to a friend how Kant's universal law test works, using a promise that somebody doesn't mean to keep." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The library is filling up. Ren hangs his coat on a chair that he won't need until three, and heads for lunch. \"What if everyone did that?\" says Kurenai. \"But everyone isn't doing it,\" says Ren. \"It's just me.\" She looks along the row of empty chairs. \"Yes. That's why it works.\"" },
        { vote: { q: "Is \"What if everyone did that?\" a good reason for Ren to move his coat?", options: ["Yes, even if nobody else ever would", "No: nobody else is doing it", "Only if somebody needs the chair before three"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Are you making an exception of yourself?" },
        { p: "A good will does what is right because it is right (P1.13). So how does it find out what is right? Kant gives it a test, and there are no results in it." },
        { callout: { t: "Test 1: the universal law", body: "\"Act only on that maxim whereby thou canst at the same time will that it should become a universal law.\" (Kant, Groundwork of the Metaphysics of Morals, 1785, section 2, trans. T. K. Abbott)" } },
        { list: ["Your maxim is the rule you are really acting on: what you will do, when, and what for.", "Now make it everybody's rule. Could it still work? Could you still want it?", "If not, don't act on it. You want everyone else to keep to the rule while you step round it. Kant calls this \"making an exception in our own favour\" (the same section)."] },
        { h: "Two ways to fail" },
        { table: { head: ["The rule", "What goes wrong when it is everybody's"], rows: [["\"I'll make a promise that I don't mean, to get what I want.\"", "It can't work. Nobody would believe a promise."], ["\"I'll never help anybody.\"", "It could work. But you can't want it: one day you will need help yourself."]] } },
        { h: "A second way to put it" },
        { callout: { t: "Test 2: the humanity formula", body: "\"So act as to treat humanity, whether in thine own person or in that of any other, in every case as an end withal, never as means only.\" (the same section)" } },
        { list: ["A means is something you use to get what you want. An end is somebody with plans and reasons of their own.", "Look at the word \"only\". You use the bus driver to get home. That is fine: she knows what is going on, and she has agreed to it.", "What is ruled out is using somebody in a way that they couldn't agree to. Lying and forcing are the clear cases."] },
        { concepts: ["universal-law", "humanity-formula"] }
      ] },
      { t: "The case", blocks: [
        { h: "Dev's promise" },
        { p: "Dev needs £20. Anna will lend it if he promises to pay her back by Friday. He knows that he can't. This is Kant's own example, in modern clothes." },
        { table: { head: ["Step", "Dev's plan"], rows: [["1. Say your rule honestly", "\"When I need money, I'll promise to pay it back, though I know that I can't.\""], ["2. Make it everybody's", "Everyone who is short of money does this, and everyone knows it"], ["3. Does the plan still work?", "No. Anna would laugh. Kant says that \"the promise itself would become impossible\"."], ["4. So", "It is wrong, even if Anna is rich and never minds"]] } },
        { p: "Test 2 gives the same answer. Anna can't agree to what is really happening, because she doesn't know. She has been turned into a cash machine." },
        { callout: { t: "The common mistake", body: "\"If everyone lied, life would be horrible.\" That is about results, and it is close to what a rule utilitarian would say. Kant's point is different. Dev's plan only works because other people keep their promises. He is living off the very rule that he is breaking." } },
        { h: "Do people think like this?" },
        { evidence: { tag: "debated", t: "\"What if they all did it?\" changes our answer", body: "In a made-up story, John wants to use a new fishing hook. One hook does no harm. If many people used one, the fish would be gone. When none of his neighbours wanted the hook, 76% of people said that it was fine for John to use it. When they all wanted it but held back, 44% did. The harm he would do was the same in both: none. It is one team's work so far, and they call this one way of judging among several. It shows how some of us judge, not whether we should.", src: "Levine, Kleiman-Weiner, Schulz, Tenenbaum & Cushman 2020, adults online in Study 2a" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"I can write a rule that passes\"" },
        { p: "Dev tries again. \"When my name is Dev, and it's a wet Tuesday, and I need £20, I'll make a false promise.\" Everybody could have that rule, and promises would survive. G. E. M. Anscombe (1958) pressed the point: the test is no use until we know how the act should be described." },
        { list: ["The reply: it has to be the rule you are really acting on.", "Would Dev still do it on a dry Thursday? Of course. So the wet Tuesday was never part of his reason. It is only there to get him through the test."] },
        { h: "\"It fails harmless things\"" },
        { p: "\"I'll go to the beach on Mondays, because it's empty then.\" If everybody did, it wouldn't be empty. So the plan fails. But surely there is nothing wrong with it?" },
        { list: ["One reply: nobody on the beach is keeping a rule for your sake. You aren't cheating on anyone, as Dev is.", "Another: this shows that the second test does the real work. Nobody is being used."] },
        { h: "\"Does he care what happens?\"" },
        { p: "Suppose that a false promise would do a lot of good, and nobody would ever know. Bentham's side says that a test which can't see that good has missed something. Kant's side says that this is what makes it a test: it holds even when there is a prize for failing it. P1.15 pushes this as far as it will go." },
        { callout: { t: "Keep this, whichever side you take", body: "\"Would I be happy for everyone to do this? And would I tell them that I'm doing it?\" Two quick questions. They catch most of the excuses that we make for ourselves." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does Kant mean by your \"maxim\"?", options: ["A law that everybody in the country has to obey", "The rule that you are really acting on", "The result that you are hoping to bring about"], a: 1,
        why: ["That is a law of the land. Your maxim is your own. The test asks whether it could be a law for everybody.", "What you will do, when, and what for. The honest version, not the one that sounds best.", "What you are hoping for is part of the rule. The maxim is the whole plan: do this, then, to get that."] },
      { q: "Why does a false promise fail Kant's first test?", options: ["As everybody's rule, it would stop working", "Because a broken promise makes people so unhappy", "Because the truth is bound to come out in the end"], a: 0,
        why: ["If everyone promised falsely, nobody would believe a promise, and yours would get you nothing.", "That is about results. Kant thinks that it would be wrong even if nobody minded.", "It might never come out. For Kant, that makes no difference."] },
      { q: "Apply · Which of these uses somebody only as a means?", options: ["Paying a stranger to carry your heavy sofa up the stairs", "Asking a friend to test you, as he is good at it", "Telling a friend it's a party, so she'll move your sofa"], a: 2, apply: true, concept: "humanity-formula",
        why: ["He knows what the job is, and has agreed to it for the money. He is a means here, but not only a means.", "You are using his skill, and he can say no. That is what friends do.", "She has agreed to a party. She never had the chance to say yes or no to the sofa."] },
      { q: "Apply · Sana rides the bus without paying. \"It runs anyway,\" she says, \"because everyone else pays.\" What would Kant say is wrong with her plan?", options: ["It needs others to keep the rule she breaks", "The bus company will lose a lot of money through it", "She is sure to be caught by an inspector one day"], a: 0, apply: true, concept: "universal-law",
        why: ["She says so herself. If everybody rode free, there would be no bus to ride.", "One fare is hardly missed. And that is a point about results.", "Suppose she never is. Kant's answer stays the same."] },
      { q: "Apply · Omar never asks for help and never gives any. \"Everyone could live like that,\" he says. Kant agrees that they could. So where does he press Omar?", options: ["On how much less happy everybody else would then be", "On whether Omar could really want it, needs and all", "On how few people would be ready to follow his rule"], a: 1, apply: true, concept: "universal-law",
        why: ["That adds up results, which isn't Kant's way in.", "This is the second way to fail. A world like that is possible, but Omar is bound to need somebody one day.", "The test doesn't ask who would follow it. It asks what you could want if they all did."] }
    ],
    stories: "Give your villain the line \"Just this once\". Then let one more person say it, and one more, until the thing they were all relying on isn't there. Nobody did much. That is what makes it frightening.",
    ref: "Universal law: act only on a rule that you could want everyone to act on. A false promise fails, because it lives off the promises other people keep. Humanity: never treat anyone only as a means. Could they agree, if they knew what was going on? Neither test is about results.",
    dialogue: { id: "P1.14", title: "The coat on the chair", start: "a",
      nodes: {
        a: q("ren", "amused", "There are forty empty chairs. My coat is on one of them. What harm is it doing?", [
          c("None. But you want nobody else to do it.", ["none", "nobody else", "want"], "b1", "You told Ren that he was making an exception of himself."),
          c("Somebody may need that chair.", ["somebody", "need", "chair"], "b2", "You thought of the person who might need the chair."),
          c("No harm at all. Leave it there.", ["no harm", "leave"], "b2", "You saw no harm in one coat.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "thinking", "All right. My rule is \"Save a chair, but only when the library is empty.\" Everybody can have that one!", [
          c("Fair, if that's really your rule.", ["fair", "really", "thats"], "c", "You let the new rule pass, as long as he meant it."),
          c("You changed it just to get through.", ["changed", "through", "just"], "c", "You said that he had rewritten his rule to pass the test.")],
          c("", [], "c", "You looked hard at Ren's new rule.")),
        b2: q("kurenai", "curious", "It's ten to three, and the room is full now. He says that he only left it because it was empty. Do you believe him?", [
          c("Yes. He didn't know it would fill up.", ["yes", "know", "fill"], "c", "You believed that Ren's reason was an honest one."),
          c("No. He left it in case it filled up.", ["no", "in case", "left it"], "c", "You spotted the rule that he was really acting on.")],
          c("", [], "c", "You asked what Ren's real rule was.")),
        c: q("kurenai", "thinking", "Now suppose he asks a girl at the next table to guard it. \"My friend is on his way,\" he tells her. There isn't any friend. Is that worse than the coat?", [
          c("Yes. Now he's using her.", ["using", "her", "now"], "e1", "You saw that the girl was being used."),
          c("No. She loses nothing by it.", ["loses", "nothing"], "e2", "You said that she had lost nothing."),
          c("Yes. It only works if people are honest.", ["honest", "works", "only"], "e3", "You saw that his lie lives off other people's honesty.")],
          c("", [], "e1", "You compared the lie with the coat.")),
        e1: end("kurenai", "pleased", "That is Kant's second test. She would have said yes to a real friend, or no to a coat. He took the choice away from her."),
        e2: end("ren", "thinking", "Nothing that you could count, no. But I wouldn't want to be the one to tell her. I think that's a clue."),
        e3: end("kurenai", "pleased", "That is Kant's first test. A lie is a guest in a house that honest people built.")
      } }
  });

  /* ================= P1.15 Would you lie to save a friend? (contested: a position) ================= */
  C({ id: "absolute-duty", name: "Absolute duty", lesson: "P1.15", gist: "A duty with no exceptions, whatever keeping it costs.",
    keyPoints: ["An absolute duty holds in every case, whatever comes of keeping it", "Kant held that not lying is one, even when a murderer asks", "He says that a lie wrongs everybody, by weakening trust in words", "It leaves other ways out: you may refuse to answer", "The hard case: two duties pull apart, and only one of them may bend"],
    cards: [["What makes a duty absolute?", "It holds in every case. No circumstance and no result makes an exception."],
      ["Whom does a lie to a murderer wrong, according to Kant?", "Not the murderer. It wrongs mankind in general, by weakening the trust that words and agreements rest on."],
      ["\"You must never lie\" and \"You must always tell\": what is the difference?", "The first rules out saying what you believe is false. It doesn't make you answer: you can stay silent or refuse.", "distinction"]],
    links: [{ to: "universal-law", type: "drawn from" }, { to: "consequentialism", type: "contrasts with" }, { to: "rights-as-limits", type: "compare with" }, { to: "prima-facie-duty", type: "softened into" }] });
  R("absolute-duty", {
    explain: { q: "Explain to a friend what an absolute duty is, and why Kant wouldn't make an exception for the murderer at the door." } });
  L({ id: "P1.15", n: 6, unit: "P1.U2", title: "Would you lie to save a friend?", kind: "contested",
    can: "Give the best case for never lying and the best case against it, and take a position.",
    concepts: ["absolute-duty"], main: "absolute-duty", sittings: [2],
    prompt: { q: "Is it ever right to lie?", options: ["No: you may refuse to answer, but never lie", "Yes, but only to stop a serious wrong", "Yes, whenever a lie would do more good than harm", "It can be the least bad choice, and still a wrong to be sorry for"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"Your friend runs in and hides upstairs,\" Ren reads. \"A man knocks. He means to kill her. 'Is she here?' he says.\" He looks up. \"Well, that's easy. 'No.' Next page.\" \"One of the greatest philosophers who ever lived thought that you mustn't,\" says Kurenai. Ren turns back a page." },
        { vote: { q: "What do you do?", options: ["Lie, at once: \"She isn't here\"", "Refuse to say, and shut the door", "Say something true that sends him the wrong way", "Never lie, even if that is all that would save her"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "A challenge from France" },
        { p: "In 1797 a French writer, Benjamin Constant, attacked the idea that telling the truth is a duty with no exceptions. Society couldn't live by it, he said. You owe the truth only to somebody who has a right to it, and nobody has a right to a truth that harms others. The man at the door was his example." },
        { p: "Kant wrote back. He didn't give an inch." },
        { callout: { t: "Kant's answer", body: "\"To be truthful (honest) in all declarations is therefore a sacred unconditional command of reason, and not to be limited by any expediency.\" (Kant, On a Supposed Right to Tell Lies from Benevolent Motives, 1797, trans. T. K. Abbott)" } },
        { list: ["\"Unconditional\": no \"unless\", and no \"but in this case\".", "\"Expediency\": what happens to be useful just now.", "A duty like that is called absolute. It holds whatever keeping it costs."] },
        { h: "Three reasons he gives" },
        { list: ["You do the murderer no wrong, he grants. But a lie wrongs mankind in general. It makes everybody's word worth less, and agreements rest on our word.", "You can't know how things will turn out. Say that she isn't in. She has just climbed out of the window, and he turns round and meets her. Your lie helped to bring that about.", "Truth isn't a thing that you hand out to those who deserve it. It is a duty to everyone."] },
        { h: "What he isn't saying" },
        { p: "He isn't saying that you must help the man. The question he sets is the hard one: you can't avoid saying yes or no. If you can shut the door, call the neighbours or say \"I won't tell you\", none of that is a lie." },
        { concepts: ["absolute-duty"] }
      ] },
      { t: "The case", blocks: [
        { h: "Four things to say at the door" },
        { p: "She is upstairs, and you know it. A lie, here, is saying what you believe is false, so that somebody will believe it." },
        { table: { head: ["What you do", "A lie?", "What he is left with"], rows: [["\"She isn't here.\"", "Yes", "A false belief, from your own words"], ["\"I saw her at the market at noon.\" (You did.)", "No: every word is true", "Very likely the same false belief"], ["\"I won't tell you.\"", "No", "A good guess"], ["You say nothing and shut the door", "No", "A good guess, and a shut door"]] } },
        { p: "Look at the first two rows. The aim is the same, and so is the result. Is the second any better? Some say yes: he draws the wrong conclusion himself. Others say that it is a lie in a better coat." },
        { h: "What do Kant's own tests say?" },
        { p: "P1.14 had two tests. Christine Korsgaard (1986) ran the lie at the door through both of them." },
        { table: { head: ["Test", "Asked about the lie at the door", "Result"], rows: [["Universal law", "Say everyone lied to murderers. Would the lie still work? He thinks that you don't know his plan, so he still expects the truth.", "Passes"], ["Humanity", "Could he agree to being lied to? No: a lie works only if he doesn't know.", "Fails"]] } },
        { list: ["So Kant's two tests, which he took to be the same law, seem to disagree.", "Her answer: live by the second among people who deal honestly. When you are dealing with evil, you may fall back on the first.", "Not everyone agrees that it passes the first test. It depends on how you describe the rule, which was Anscombe's point (P1.14)."] },
        { h: "What do most people think?" },
        { evidence: { tag: "debated", t: "People often admire a lie that helps", body: "In a money game, one player could lie to win the other player more, or tell a truth that paid only himself. People who watched rated the helpful liar as the more moral of the two. A lie that helped nobody was rated worse than the truth. A later paper by one of the authors agrees: many people accept a lie that prevents pointless harm. The sums were small, and most of this is one team's work. It tells us what people admire, not what is right.", src: "Levine & Schweitzer 2014, three studies; Levine 2022" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case for never lying" },
        { list: ["Nearly everybody who lies thinks that theirs is the kind sort. A rule with a door in it will be used by people in a hurry.", "If he kills her, he does it. You are answerable for what you say, and he is answerable for what he does.", "The story leaves out what life leaves in: silence, a locked door, a telephone. How often is a lie really the only way?", "When you lie to people, you decide for them what they may know. We are quick to forgive that in ourselves, and slow to forgive it in others."] },
        { h: "The best case for the lie" },
        { list: ["There is another duty in the room: to protect her. Why should truth win every time, and her life never?", "\"You can't know how it will turn out\" cuts both ways. You can't know that the truth will turn out well either. And you do know which is likelier.", "Trust in words is worth guarding because of what it does for people. A lie that saves one of them from a murderer hardly threatens it.", "Clean hands aren't worth much if somebody else pays for them."] },
        { h: "And in between" },
        { p: "Perhaps not lying is a real duty, and a heavy one, that something heavier can still outweigh. W. D. Ross argued for duties of this kind in 1930 (P1.22). That fits what most of us feel. The price is that no rule tells you when. You have to judge, and you may be judging in your own favour." },
        { callout: { t: "Where they really disagree", body: "Everybody here wants her to live, Kant included. They disagree about whether a duty can be so basic that nothing outweighs it. If you think that one can, which one? If you think that none can, what do you say to the person who always finds a reason?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What makes a duty absolute?", options: ["Nearly everybody agrees that you should keep it", "There is a heavy punishment for breaking it", "It holds, whatever keeping it may cost"], a: 2,
        why: ["Many duties are agreed on by everyone and still have exceptions. Agreement isn't the point.", "Punishment is what others do about it. A duty can be absolute even if nobody would ever know.", "No case is let off, and no result makes an exception."] },
      { q: "How did Constant answer the idea that you must always tell the truth?", options: ["You owe it only when a lie would be found out", "You owe it only to those with a right to it", "You owe it only to your friends and your family"], a: 1,
        why: ["That would make it a matter of not being caught. His point is about who may claim the truth.", "And nobody, he said, has a right to a truth that harms others. Kant answered that truth is owed to everyone.", "He didn't draw the line at people you know. A stranger can have a right to the truth."] },
      { q: "Kant says that the lie at the door does the murderer himself no wrong. Whom does it wrong, then?", options: ["Everybody, as it weakens trust in people's words", "Your friend upstairs, who never asked you to lie", "Nobody at all, although it still breaks a rule"], a: 0,
        why: ["He calls it a wrong done to mankind, since agreements of every kind rest on people's word.", "He doesn't say that. She may well be glad of it.", "For him it isn't a rule for its own sake. Somebody is wronged: all of us are."] },
      { q: "Apply · Your aunt has knitted you a jumper. You don't like it. \"Do you love it?\" she asks. Which reply keeps strictly to Kant's rule against lying?", options: ["\"I love it!\", since the lie is such a small one", "\"I love it!\", since the truth would only hurt her", "\"You must have spent weeks on this!\""], a: 2, apply: true, concept: "absolute-duty",
        why: ["An absolute duty makes no exception for size.", "It makes no exception for kindness either. That is just what is hard about it.", "It is true, and it isn't a lie. Whether it is quite open with her is another good question."] },
      { q: "Apply · Nadia thinks that keeping a promise is an absolute duty, and the only one. She promised to be at the match by two. On the way she sees an old man fall, and nobody else is about. What does her view tell her, taken strictly?", options: ["Go on to the match, sorry as she may be", "Stop, because his need is so much greater", "Stop, if her team would forgive her for it"], a: 0, apply: true, concept: "absolute-duty",
        why: ["That is what \"absolute\" means. If it seems wrong to you, you have found what the word costs.", "That weighs one duty against another. An absolute duty can't be outweighed.", "Being forgiven afterwards doesn't make it kept. Her view has no \"unless\" in it."] }
    ],
    stories: "Write a character who never lies, and let everyone know it. Then have the wrong person ask her the right question. Whatever she does next, even silence, will tell him something.",
    ref: "Absolute duty: no exceptions, whatever it costs. Kant: a lie wrongs everyone, even a lie to a murderer. You may still refuse to answer. Constant: truth is owed only to those with a right to it. In between: a heavy duty that something heavier can outweigh, with no rule to say when.",
    dialogue: { id: "P1.15", title: "A man knocks", start: "a",
      nodes: {
        a: q("ren", "serious", "He's at the door. She's upstairs. I say \"She isn't here\", and I sleep well tonight. What's wrong with that?", [
          c("Nothing. Her life matters more.", ["nothing", "life", "matters"], "b1", "You put her life above the truth."),
          c("You could just refuse to answer.", ["refuse", "answer"], "b2", "You looked for a way out that wasn't a lie."),
          c("It's still a lie, even if it's a good one.", ["still", "good one", "even"], "b2", "You said that a good lie is still a lie.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "thinking", "Then her life outweighs the truth. What about her job? Or her feelings?", [
          c("Her job, perhaps. Her feelings, no.", ["job", "perhaps"], "c", "You drew a line somewhere between a job and hurt feelings."),
          c("Only a life. Nothing less.", ["only", "less"], "c", "You allowed a lie for a life and for nothing less."),
          c("Whatever does more good than harm.", ["more good", "whatever", "harm"], "c", "You let the results decide each time.")],
          c("", [], "c", "You looked for where the line should be.")),
        b2: q("ren", "sceptical", "He isn't stupid. If I say \"I won't tell you\", he'll be up those stairs. Now what?", [
          c("Then I'd stand in his way.", ["stand", "way"], "c", "You would sooner stand in his way than lie."),
          c("Then yes, I'd lie.", ["yes", "id lie"], "c", "You would lie when nothing else was left."),
          c("Say something true that misleads him.", ["true", "mislead"], "c", "You would mislead him with a true sentence.")],
          c("", [], "c", "You thought about what to do when silence fails.")),
        c: q("kurenai", "curious", "One more. It's you upstairs. Your friend at the door never lies, and you know it. Do you want her to start now?", [
          c("Yes. I'd want her to lie for me.", ["yes", "lie for"], "e1", "You would want your friend to lie for you."),
          c("No. I'd trust her to find another way.", ["trust", "another", "no"], "e2", "You would trust her to find a way without a lie."),
          c("Yes, and I'd know what it cost her.", ["cost", "know"], "e3", "You would want the lie, and count what it cost her.")],
          c("", [], "e3", "You put yourself upstairs.")),
        e1: end("ren", "pleased", "So would I. Kant would have to explain that to me through a very thick door."),
        e2: end("kurenai", "pleased", "Then you see what a person like that is worth. You believe every word she says, on every other day of the year."),
        e3: end("kurenai", "thinking", "Then perhaps not lying is a duty that can be outweighed, but never for nothing. Hold on to that. P1.22 gives it a name.")
      } }
  });

  /* ================= P1.16 What we could all agree to ================= */
  C({ id: "social-contract", name: "The social contract", lesson: "P1.16", gist: "Right rules are the ones people could agree to live by together.",
    keyPoints: ["Rules are right because people could agree to live by them", "Without shared rules, everyone has to fear everyone else (Hobbes)", "So each gives up some freedom, as long as the others do too", "Nobody signed it: it is a test of rules, not a piece of history", "It matters who is at the table, and how strong each of them is"],
    cards: [["What makes a rule right, on a social contract view?", "People could agree to live by it together, each giving up something as long as the others do."],
      ["Why would anyone agree to rules at all, according to Hobbes?", "Because life with no shared rules, and nobody to keep them, would be full of fear for everybody."],
      ["\"I never signed it.\" How do most social contract thinkers today reply?", "It isn't a report of a real deal. It is a test: which rules could people agree to?"]],
    links: [{ to: "veil-of-ignorance", type: "made fair by" }, { to: "universal-law", type: "compare with" }, { to: "consequentialism", type: "contrasts with" }, { to: "cultural-relativism", type: "differs from" }] });
  C({ id: "veil-of-ignorance", name: "The veil of ignorance", lesson: "P1.16", gist: "Choose the rules as if you didn't know which person you will be.",
    keyPoints: ["You choose the rules before you know who you will be", "It hides your wealth, talents, sex, race, beliefs and plans", "It leaves you general facts about how people and societies work", "You can't tilt the rules towards yourself, so the choice is a fair one", "Rawls thought that you would look hardest at the worst place you might get"],
    cards: [["What is the veil of ignorance?", "Rawls's device: choose the rules for a society without knowing who you will be in it."],
      ["What does the veil of ignorance hide, and what does it leave you?", "It hides who you are: wealth, talents, sex, race, beliefs. It leaves you general facts about how people and societies work."],
      ["When does Rawls allow some people to have more than others?", "When every post is open to all on fair terms, and the gap makes the worst-off better off than they would otherwise be."]],
    links: [{ to: "social-contract", type: "makes fair" }, { to: "consequentialism", type: "argues against" }, { to: "rights-as-limits", type: "supports" }] });
  R("social-contract", {
    evaluate: judge("The people in a dark lane agree to pay £5 a month each for lights. Mr Hale never agreed, and won't pay. He walks home under the lights every night. \"I didn't ask for them,\" he says, \"and I never signed a thing.\"",
      "Does Mr Hale owe his share?",
      "Takes a side, and says whether using something can bind you as an agreement does",
      "Gives the best point for the other side",
      "Names a change to the story that would change your answer") });
  R("veil-of-ignorance", {
    explain: { q: "Explain to a friend what the veil of ignorance hides, and why hiding it might make the rules fairer." },
    evaluate: judge("Five friends start a band. Before they have written a note, they agree to split whatever they earn equally. A year later, one song by Jo has earned nearly all of it. \"I agreed when I didn't know,\" says Jo. \"Now I know.\"",
      "Is the equal split still fair?",
      "Takes a side, and says whether not knowing made the agreement fairer",
      "Gives the best point for the other side",
      "Names something about the band, or the song, that would change your answer") });
  L({ id: "P1.16", n: 7, unit: "P1.U2", title: "What we could all agree to", kind: "explain",
    can: "Explain how an agreement could make a rule right, and use the veil of ignorance on a real choice.",
    concepts: ["social-contract", "veil-of-ignorance"], main: "social-contract", sittings: [2],
    prompt: { q: "Explain to a friend how rules could be right because people would agree to them, even if nobody ever did." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "One slice of cake is left, and Ren has the knife. He is about to cut it a third of the way along. \"You cut,\" says Kurenai, \"and I choose.\" The knife stops. Ren goes to fetch a ruler." },
        { vote: { q: "What makes \"you cut, I choose\" fair?", options: ["The two pieces come out the same size", "The cutter doesn't know which piece he'll get", "They have both agreed to do it that way"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Right and wrong as a deal" },
        { p: "Bentham looks for right in results. Kant looks for it in reason. There is a third place to look: in what people could agree to." },
        { p: "Thomas Hobbes wrote in the years of England's civil war. He asked what life would be like with no shared rules, and nobody strong enough to keep them. Everyone would fear everyone else." },
        { callout: { t: "Life without rules", body: "\"and the life of man, solitary, poore, nasty, brutish, and short.\" (Hobbes, Leviathan, 1651, ch. XIII; the spelling is his)" } },
        { list: ["So it pays each of us to give up some freedom, as long as the others do too. I won't rob you, and you won't rob me.", "That is a social contract. A rule is right because people could agree to live by it together.", "Nobody ever signed it. Most people who hold this view today use it as a test for rules, not as a piece of history."] },
        { h: "But who is at the table?" },
        { p: "If the strong bargain with the weak, they will get a strong man's deal. John Rawls (1971) had an idea for that. Choose the rules from behind a veil of ignorance." },
        { table: { head: ["Hidden from you", "Still known to you"], rows: [["Whether you are rich or poor", "How people generally behave"], ["Your talents, strength, sex and race", "How societies and money work"], ["What you believe, and what you want from life", "That freedom, chances and income are useful, whatever you want"]] } },
        { p: "It is Ren with the knife. When you don't know which piece is yours, you cut with care." },
        { concepts: ["social-contract", "veil-of-ignorance"] }
      ] },
      { t: "The case", blocks: [
        { h: "Choose your society" },
        { p: "Each of these made-up societies has three groups of the same size. You will be in one of the groups, and you don't know which. The numbers stand for income and chances in life. At 5, you barely get by." },
        { table: { head: ["Society", "Worst-off", "Middle", "Best-off", "Average"], rows: [["Level", "10", "10", "10", "10"], ["Gentle", "14", "22", "36", "24"], ["Floor", "12", "30", "54", "32"], ["Steep", "8", "30", "70", "36"]] } },
        { p: "Pick one before you read on. Where would you choose to be born?" },
        { h: "What Rawls says" },
        { list: ["Freedom first. Behind the veil, nobody would risk being born into a group with fewer rights. So everyone gets the same basic freedoms.", "Every post must be open to all, on fair terms.", "Then money. Gaps are fine if they lift the people at the bottom. Level is out: in Gentle, everyone does better.", "Between the other three he picks Gentle, where the worst-off have the most. This is your only life. Why gamble with it, when you don't even know the odds?"] },
        { h: "What others say" },
        { list: ["John Harsanyi (1975): if you know nothing, treat every place as equally likely. Then the best bet is the highest average well-being. If these numbers measure that, it is Steep.", "Plenty of people like a mixture: put a floor under everybody, and then go for the highest average. If the floor is 12, that is the society called Floor."] },
        { evidence: { tag: "debated", t: "What do people choose?", body: "Groups in a laboratory had to agree on a rule for sharing out money before they knew what their own share would be. Their favourite by far was the highest average with a floor under it, and not Rawls's rule. Students in Poland chose in much the same way. But when a later study made the bottom place far worse to land in, most people did choose Rawls's rule. They were playing for small sums, not for a whole life.", src: "Frohlich, Oppenheimer & Eavey 1987; Lissowski, Tyszka & Okrasa 1991; Teng, Wang & Yang 2020" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"I never agreed to anything\"" },
        { p: "\"You would have agreed\" isn't the same as \"you did\". Ronald Dworkin (1977) put it sharply: an agreement that you would have made isn't a weaker kind of agreement. It is no agreement at all." },
        { list: ["The reply: the veil was never meant to bind you like a signature. It helps you to see which rules are fair, by hiding what might bias you.", "Schools do the same when they cover the names on exam papers."] },
        { h: "\"Not everybody is at the table\"" },
        { p: "If morality is a deal that pays, what about those who can't pay their side? Babies, people who need care all their lives, animals. Martha Nussbaum (2006) argues that contract theories leave them out, or leave them until last." },
        { list: ["The reply: Rawls took it that everybody at the table can do their share. So make his veil thicker. Suppose that you might turn out to need care all your life. You would soon write some rules about it.", "Whether animals belong behind the veil is harder. P1.20 takes it up."] },
        { h: "\"You've hidden too much\"" },
        { list: ["Take away your family, your faith and everything you care about. Is there anybody left to choose? (Michael Sandel, 1982)", "Two societies can have the same numbers. In one, people earned what they have. In the other, they stole it. The veil shows you the numbers, and hides how they came about. (Robert Nozick, 1974, made a point like this.)", "The reply: you needn't become nobody. You only have to leave out what you couldn't say aloud to the others: \"I'd like this rule, because I happen to be rich.\""] },
        { callout: { t: "Where they really disagree", body: "Is a rule fair because we would choose it from behind the veil? Or would we choose it because it is fair already? If it is the second, the veil is a good pair of glasses. It isn't where right and wrong come from." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "On a social contract view, what makes a rule right?", options: ["Somebody is strong enough to make people obey it", "People could agree to live by it together", "Our ancestors signed up to it a long time ago"], a: 1,
        why: ["Hobbes thinks that you need somebody to keep the rules. But force alone doesn't make a rule right.", "Each gives something up, on condition that the others do. That is the deal.", "Nobody signed anything. The contract is a test that you can put to any rule today."] },
      { q: "Which of these does the veil of ignorance hide from you?", options: ["Whether you will turn out rich or poor", "That a good income is a useful thing to have", "How people behave when money is short"], a: 0,
        why: ["It hides your own place, so you can't shape the rules to suit it.", "You know that freedom, chances and income help with almost any life that you might want.", "You keep general facts like that. Without them, you couldn't choose sensibly."] },
      { q: "Why does Rawls want you not to know who you'll be?", options: ["So that everyone will end up with the same amount", "So that you will have to pick a rule at random", "So that you can't tilt the rules your way"], a: 2,
        why: ["He allows gaps, if they make the worst-off better off.", "You still think hard, and with reasons. You just can't use the reason \"because it suits me\".", "It works like \"you cut, I choose\". Not knowing makes looking after yourself the same as being fair."] },
      { q: "Apply · Four flatmates agree that whoever cooks doesn't wash up. A week later Bo says, \"It's a fine rule. You three keep to it, and I'll skip my turn.\" What would a social contract thinker tell him?", options: ["That he may skip it, as nothing was ever written down", "That the deal binds each if the others keep it", "That a rule is no use once somebody dislikes it"], a: 1, apply: true, concept: "social-contract",
        why: ["Writing it down was never the point. He is taking what the rule gives him.", "He wants their half of the bargain without his own. None of the others could agree to that.", "Everybody dislikes a rule on some days. The question is whether they could agree to live by it."] },
      { q: "Apply · Six pupils are planning a new playground. All six love football. How could they use Rawls's idea?", options: ["By finding out which plan would please the most pupils", "By letting whoever knows most about playgrounds decide", "By planning as if they might turn out to be any pupil"], a: 2, apply: true, concept: "veil-of-ignorance",
        why: ["That adds up what people like. A pupil in a wheelchair could be outvoted every time.", "Knowing a lot is useful. It doesn't stop somebody from favouring their own game.", "Then the one who hates football, and the one who uses a wheelchair, are people that they might be."] }
    ],
    stories: "Build your world's laws from behind the veil. Then put your hero in the one place that its makers forgot. The best rebels aren't against the rules. They are the people nobody pictured when the rules were written.",
    ref: "Social contract: rules are right if people could agree to live by them. Hobbes: without them, fear. Rawls's veil: choose before you know who you'll be. He picks equal freedoms, fair chances, and gaps only if they lift the worst-off. Harsanyi picks the best average. Many people want a floor.",
    dialogue: { id: "P1.16", title: "You cut, I choose", start: "a",
      nodes: {
        a: q("ren", "amused", "I measured it. To the millimetre! Have you ever seen fairer cake? And I only did it because I'm greedy.", [
          c("So the rule made you fair, not your heart.", ["rule", "heart", "made"], "b1", "You saw that a good rule can get fairness out of greed."),
          c("Then it isn't really fairness.", ["isnt", "really", "then"], "b2", "You doubted that greed can add up to fairness."),
          c("What if you both like the smaller piece?", ["smaller", "both"], "b1", "You looked for a case where the trick would fail.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "It works because he might get either piece. Now, a whole country. Could you write its laws like that?", [
          c("Yes, if I didn't know who I'd be.", ["know", "who", "yes"], "c", "You took the cake trick to a whole country."),
          c("No. I always know who I am.", ["always", "am", "no"], "c", "You said that you can't forget who you are.")],
          c("", [], "c", "You tried the cake trick on a country.")),
        b2: q("kurenai", "thinking", "Perhaps. But if everybody gets a fair slice, does it matter why the knife went where it did?", [
          c("Not for cake. It's the slices that count.", ["slices", "cake", "not"], "c", "You said that fair slices are what count."),
          c("Yes. Next time there may be no chooser.", ["next", "chooser", "yes"], "c", "You worried about what he would do with nobody choosing.")],
          c("", [], "c", "You weighed the fair slice against the reason for it.")),
        c: q("ren", "thinking", "So I'm behind the veil. One society has a dazzling top and a grim bottom. One is just decent, all the way down. Which?", [
          c("The decent one. I might be at the bottom.", ["decent", "bottom"], "e1", "You chose the society with the best bottom place."),
          c("The dazzling one. I'd take the chance.", ["dazzling", "chance"], "e2", "You took a chance on the dazzling society."),
          c("Dazzling, but put a floor under it first.", ["floor", "under", "first"], "e3", "You wanted a floor first, and the dazzle after it.")],
          c("", [], "e1", "You chose a society without knowing your place in it.")),
        e1: end("kurenai", "pleased", "So did Rawls. He'd ask one thing more of you: would you still say so when the veil comes off, and you are at the top?"),
        e2: end("kurenai", "curious", "A gambler. Then you must be able to look at whoever lands at the bottom and say, \"I would have taken that.\" Could you?"),
        e3: end("ren", "pleased", "That's what most of the groups in the laboratory wanted. Now the argument starts: how high is the floor?")
      } }
  });

  /* ================= P1.17 Checkpoint: one case, three theories ================= */
  L({ id: "P1.17", n: 8, unit: "P1.U2", title: "Checkpoint: one case, three theories", kind: "checkpoint",
    can: "Judge one case by its results, by Kant's tests and by what people could agree to, and say where you stand.",
    concepts: [], main: null,
    pages: [
      { t: "\"Has the college rung?\"", blocks: [
        { h: "Friday, backstage" },
        { story: "\"Tell me the minute they ring,\" says Sol on Monday. \"Promise?\" \"Promise,\" says Mika. The music college rings on Friday at five. It is a no. At seven, Sol is in costume, with three hundred people in their seats. \"Has the college rung?\" Mika looks straight at him. \"Not yet,\" she says." },
        { h: "What happened next" },
        { list: [
          "Sol had never sung so well. The hall stood up for him.",
          "Mika is the director. At ten she found him and told him everything. Nobody made her. She went because she thought that she owed it to him. She was as gentle as she could be, and he was furious.",
          "The drama society is going to write a rule for next year's shows."] },
        { h: "What people say about it" },
        { table: { head: ["Who", "What they say"], rows: [
          ["Mika", "\"He'd have fallen to pieces. Three hundred people had a wonderful evening, and he got the same news three hours later.\""],
          ["Sol", "\"It was my news. You looked at me and lied.\""],
          ["Bea, stage manager", "\"Mika asked me to say 'Not yet' as well. I said no. I don't lie, for a show or for anything else.\""],
          ["Jun, on the door", "\"I knew, and I kept quiet. She'd promised me a place at the party.\""],
          ["Sol's mother", "\"You never lie. I'd have told him at once.\""]] } },
        { p: "Nobody here is a villain. You have to say what each theory sees in those two words, \"Not yet\", and whether it sees enough." }
      ] }
    ]
  });
  M.checkpoint({ unit: "P1.U2", title: "Consequences and duties checkpoint · \"Has the college rung?\"",
    concepts: ["consequentialism", "hedonic-calculus", "higher-pleasures", "rule-utilitarianism", "rights-as-limits", "integrity-objection", "good-will", "duty-and-inclination", "universal-law", "humanity-formula", "absolute-duty", "social-contract", "veil-of-ignorance"],
    cards: ["consequentialism:0", "hedonic-calculus:0", "higher-pleasures:1", "rule-utilitarianism:0", "rights-as-limits:0", "integrity-objection:0", "good-will:0", "duty-and-inclination:0", "universal-law:1", "humanity-formula:0", "absolute-duty:0", "social-contract:0", "veil-of-ignorance:0"],
    apply: [
      { q: "A consequentialist wants to judge Mika's \"Not yet\". What does she most need to know?", options: ["How things went, against how else they could have gone", "Whether Mika had given Sol her word on the Monday before", "Whether Mika said it to be kind, or to save her show"], a: 0, concept: "consequentialism",
        why: ["Results, compared with what else she could have done. A calm word at seven belongs in the comparison too.", "The promise counts for her only through what breaking it leads to.", "Motives matter for her only through their results. The same lie from a selfish director would get the same verdict."] },
      { q: "\"Three hundred people were happy, and one was sad,\" says Mika, working out the sum. What has she left off Bentham's list?", options: ["How many people there were to enjoy the evening", "How the lie may hurt Sol's trust in her later on", "How strong everybody's enjoyment of the evening was"], a: 1, concept: "hedonic-calculus",
        why: ["She counted that. It is nearly the whole of her argument.", "Bentham asks what will follow, and how long it will last. A pleasure with pain behind it isn't a pure one.", "\"A wonderful evening\" is about strength. She has that in the sum."] },
      { q: "\"A comedian would have given them more laughs for less trouble,\" says Jun. Which reply is Mill's?", options: ["\"Then the comedian would have made the better evening.\"", "\"Laughing isn't a real pleasure, so it doesn't count.\"", "\"Ask the people who know and love both kinds.\""], a: 2, concept: "higher-pleasures",
        why: ["That is Bentham's reply, if the laughs really were the greater pleasure.", "Mill never says that. A lower pleasure is still a pleasure, and it counts.", "If they wouldn't give up the one for any amount of the other, it is the higher pleasure."] },
      { q: "\"This one lie did more good than harm,\" says Mika. What would a rule utilitarian ask her?", options: ["\"What if we all hid bad news when it suited us?\"", "\"Are you quite sure that it did more good than harm?\"", "\"Did you feel bad about it while you were saying it?\""], a: 0, concept: "rule-utilitarianism",
        why: ["The rule is what gets tested. If people lived by it, nobody could trust a \"Not yet\" again.", "That is the act utilitarian's question. It stays with this one lie.", "How she felt isn't a test of the act or of the rule."] },
      { q: "\"It was my news,\" says Sol. Take his words as a claim about a right that limits what others may do. What is he saying?", options: ["That his hurt was greater than everyone's pleasure", "That the show wasn't half as good as Mika thinks", "That no pleasure in the hall made it hers to keep"], a: 2, concept: "rights-as-limits",
        why: ["That would be one more entry in the sum. He is saying that the sum doesn't settle it.", "He may think that it was a triumph. His complaint would be the same.", "A right in this sense isn't weighed against the total. It says what may not be done, whatever the total."] },
      { q: "Mika told Bea that saying \"Not yet\" would be best for everyone. Bea still refused. How would Williams defend her?", options: ["Sol would probably have seen that she was lying", "Honesty is part of who she is, not one more score", "Her refusal made the evening better for everybody"], a: 1, concept: "integrity-objection",
        why: ["That says that the lie would have failed. Suppose it would have worked: she still has an objection.", "To ask her to drop it whenever the total tips is to cut her off from what she stands for.", "That defends her by results. His point is that she shouldn't have to win on those terms."] },
      { q: "At ten, Mika went to tell Sol. She tried hard, and it went badly. What would Kant say about that act?", options: ["Its worth isn't lost because it went badly", "It would have had worth if he had forgiven her", "It had none, since she had lied to him earlier"], a: 0, concept: "good-will",
        why: ["She went because she owed it to him, and did all she could. Its worth never came from how he took it.", "That makes its worth hang on the result, which Kant won't do.", "The lie is a different act. One wrong at seven doesn't empty what she did at ten."] },
      { q: "Suppose for a moment that keeping quiet was the right thing to do. Jun kept quiet, for a place at the party. What would Kant say?", options: ["He acted from duty, as it was the right thing to do", "He acted in line with duty, but not from duty", "He acted against duty, as he got something for it"], a: 1, concept: "duty-and-inclination",
        why: ["Being right isn't enough. It depends on why he did it, and he did it for the party.", "It was the right act for another reason. Take away the party, and he might have told.", "Getting something out of it doesn't make a right act wrong. It only means there is no moral credit."] },
      { q: "Put Mika's rule honestly: \"When the truth would spoil something, I'll say that there's no news.\" How does it do on Kant's first test?", options: ["It passes, as long as the truth really would spoil it", "It fails, because so many people would be made sad", "It fails, because \"no news\" would mean nothing"], a: 2, concept: "universal-law",
        why: ["The test isn't whether her reason was a good one. It is whether everybody could act on the rule.", "That counts results, which isn't what the test asks.", "If everybody had that rule, nobody would be calmed by \"Not yet\". Her plan needs a world that doesn't follow it."] },
      { q: "Which of these, at seven o'clock, would treat Sol as an end, and not only as the star of the show?", options: ["\"Not yet,\" said as kindly and gently as she could", "\"Not yet,\" and a big party for him when it was over", "\"They've rung. Do you want it now, or after?\""], a: 2, concept: "humanity-formula",
        why: ["A gentle lie still goes round him. He can't agree to what he doesn't know about.", "A present afterwards doesn't give him back the choice.", "It gives him the choice. He may well guess the answer, but what to do about it is his to decide."] },
      { q: "\"You never lie,\" says Sol's mother. What would show that she holds it as an absolute duty?", options: ["She'd say so even if a lie had saved the show", "She thinks that this lie did more harm than good", "She knows that most of the parents agree with her"], a: 0, concept: "absolute-duty",
        why: ["No good result, however large, makes an exception. That is what the word means.", "Then she is weighing results. A lie that did more good would pass.", "Agreement isn't the point. She could be the only one, and hold it all the same."] },
      { q: "The society suggests a rule: \"In the hour before a show, no news unless you've asked for it.\" On a social contract view, what would make it a right rule?", options: ["It would have given this year's show a better evening", "Everyone in the society could agree to live by it", "The director wrote it, and the director is in charge"], a: 1, concept: "social-contract",
        why: ["That is a reason about results, and about one evening.", "Each of them gives something up, and each gets something back. That is the test.", "Being in charge lets you announce a rule. It doesn't make it one that people could agree to."] },
      { q: "How should they choose next year's rule, if they use Rawls's idea?", options: ["As if they might turn out to be Sol, or Mika, or Jun", "As if all of them were sure to be next year's director", "As if there would never be any bad news to pass on again"], a: 0, concept: "veil-of-ignorance",
        why: ["Not knowing whose place you will have, you look at the rule from every one of them.", "Then they would choose the rule that suits a director. That is what the veil is there to stop.", "The veil hides who you are. It doesn't hide the fact that bad news comes."] }
    ],
    map: { claims: ["Mika shouldn't have said \"Not yet\".", "It was his news, and she took the choice away from him.", "He couldn't agree to a lie that he didn't know about.", "Three hundred people had a wonderful evening.", "A right isn't overruled by adding up pleasure.", "If everyone hid bad news, nobody could trust \"Not yet\"."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 5, j: "because", d: 1 }, { t: 3, j: "but", d: 1 }, { t: 4, j: "but", d: 2 }] },
    synthesis: { q: "Was Mika right to say \"Not yet\"? Answer in a few bullets. What would somebody who judges by results say, once everything is counted? What do Kant's two tests say? What rule could the whole society agree to, if none of them knew whose place they would have? Say what one of these theories misses. Finish with where you stand, and what would change your mind.",
      rubric: [
        { t: "Judges the lie by its results, and counts more than the happy audience", concept: "consequentialism", rung: "Explain" },
        { t: "Puts Mika's rule, or her treatment of Sol, through one of Kant's tests, and says why it passes or fails", concept: "universal-law", rung: "Explain" },
        { t: "Suggests a rule for next year, and says why people could agree to it without knowing whose place they would have", concept: "veil-of-ignorance", rung: "Explain" },
        { t: "Weighs Sol's claim that it was his news against the good evening, and gives a reason", concept: "rights-as-limits", rung: "Evaluate" },
        { t: "Says something that one of the three theories misses or gets wrong here, and how its defender might reply", concept: "consequentialism", rung: "Evaluate" },
        { t: "Says whether a lie like this can ever be right, whichever side you take, and names something that would change your mind", concept: "absolute-duty", rung: "Evaluate" }] }
  });

  M.spine();
})();

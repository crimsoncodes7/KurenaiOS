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
      { q: "What does Kant mean by your \"maxim\"?", options: ["The rule that you are really acting on", "A law that everybody in the country has to obey", "The result that you are hoping to bring about"], a: 0,
        why: ["What you will do, when, and what for. The honest version, not the one that sounds best.", "That is a law of the land. Your maxim is your own. The test asks whether it could be a law for everybody.", "What you are hoping for is part of the rule. The maxim is the whole plan: do this, then, to get that."] },
      { q: "Why does a false promise fail Kant's first test?", options: ["Because a broken promise makes people so unhappy", "As everybody's rule, it would stop working", "Because the truth is bound to come out in the end"], a: 1,
        why: ["That is about results. Kant thinks that it would be wrong even if nobody minded.", "If everyone promised falsely, nobody would believe a promise, and yours would get you nothing.", "It might never come out. For Kant, that makes no difference."] },
      { q: "Apply · Which of these uses somebody only as a means?", options: ["Paying a stranger to carry your heavy sofa up the stairs", "Asking a friend to test you, as he is good at it", "Saying it's a party, so a friend will carry it"], a: 2, apply: true, concept: "humanity-formula",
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
        { table: { head: ["Test", "Asked about the lie at the door", "Result"], rows: [["Universal law", "Say everyone lied to murderers. Would the lie still work? He thinks that you don't know his plan, so he still expects the truth.", "It passes"], ["Humanity", "Could he agree to being lied to? No: a lie works only if he doesn't know.", "It fails"]] } },
        { list: ["So Kant's two tests, which he took to be the same law, seem to disagree.", "Her answer: live by the second among people who deal honestly. When you are dealing with evil, you may fall back on the first."] },
        { h: "What do most people think?" },
        { evidence: { tag: "robust", t: "People often admire a lie that helps", body: "In a money game, one player could lie to win the other player more, or tell a truth that paid only himself. People who watched rated the helpful liar as the more moral of the two. A lie that helped nobody was rated worse than the truth. Later studies agree: many people accept a lie that prevents pointless harm. The sums were small, and this tells us what people admire, not what is right.", src: "Levine & Schweitzer 2014, three studies; Levine 2022" } }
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
      { q: "How did Constant answer the idea that you must always tell the truth?", options: ["You owe it only to those with a right to it", "You owe it only when a lie would be found out", "You owe it only to your friends and your family"], a: 0,
        why: ["And nobody, he said, has a right to a truth that harms others. Kant answered that truth is owed to everyone.", "That would make it a matter of not being caught. His point is about who may claim the truth.", "He didn't draw the line at people you know. A stranger can have a right to the truth."] },
      { q: "Kant says that the lie at the door does the murderer himself no wrong. Whom does it wrong, then?", options: ["Your friend upstairs, who never asked you to lie", "Everybody, as it weakens trust in people's words", "Nobody at all, although it still breaks a rule"], a: 1,
        why: ["He doesn't say that. She may well be glad of it.", "He calls it a wrong done to mankind, since agreements of every kind rest on people's word.", "For him it isn't a rule for its own sake. Somebody is wronged: all of us are."] },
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
  M.spine();
})();

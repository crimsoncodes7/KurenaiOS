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
  M.spine();
})();

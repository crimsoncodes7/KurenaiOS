/* Kurenai OS — data/content/mind-y1b.js
   Mind · Psychology · Y1.U1, How memory works: Y1.6 to Y1.9 (docs/mind-plan.md §2.1).
   AUTHORED and original, on F2's shape (js/data/content/mind-f2.js lists the page blocks). Every
   finding names its study and carries its evidence tag (invariant 141). One block is new to Y1:
     { self: { lab: "scene", t } }            an experiment on yourself (js/modules/mindself.js)
   The witness, the café, the club and the fair are invented; so is any number called invented. */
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

  /* ================= Y1.6 Memory is rebuilt, not replayed ================= */
  C({ id: "reconstruction", name: "Reconstruction", lesson: "Y1.6", gist: "Remembering builds the scene again from pieces. It doesn't play a recording.",
    keyPoints: ["Remembering rebuilds an event from stored pieces; it doesn't play a recording", "Gaps are filled with what usually happens and with what you heard later", "The filled-in parts feel just like the rest", "The gist tends to survive better than the details"],
    cards: [["What does it mean to say that memory is reconstructive?", "Remembering rebuilds an event from stored pieces, filling the gaps. It doesn't play back a recording."],
      ["When you rebuild a memory, where can the filled-in parts come from?", "From what usually happens in scenes like that, and from what you saw or heard afterwards."],
      ["Why can't you easily spot the filled-in parts of a memory?", "They feel just like the rest. Nothing marks them as guesses."]],
    links: [{ to: "schema", type: "fills gaps from" }, { to: "misinformation-effect", type: "is open to" }] });
  C({ id: "schema", name: "Schema", lesson: "Y1.6", gist: "Your outline of how a kind of thing usually goes.",
    keyPoints: ["A schema is a mental outline of a familiar kind of place, event or person", "It helps you understand quickly and recall what fits", "It can also supply details that fit but were never there", "Odd details may be dropped, or turned into something familiar"],
    cards: [["What is a schema?", "A mental outline of how a familiar kind of place, event or person usually is."],
      ["Name one way a schema helps memory and one way it misleads it.", "It helps you understand and recall what fits. It can also add details that fit but were never there."]],
    links: [{ to: "reconstruction", type: "supplies" }, { to: "base-rate", type: "works like" }] });
  C({ id: "misinformation-effect", name: "The misinformation effect", lesson: "Y1.6", gist: "Something you hear afterwards turns up in what you remember.",
    keyPoints: ["Something false you learn after an event can turn up in your memory of it", "A question can carry the false detail without anyone meaning it to", "Most people in a study may resist it, but some don't", "A clear warning makes it weaker"],
    cards: [["What is the misinformation effect?", "Something false that you learn after an event turns up in how you remember the event."],
      ["How can a question plant a detail?", "By taking it for granted. \"What colour was his hat?\" tells you that he had one."],
      ["What makes the misinformation effect weaker?", "A clear warning that some of what you heard afterwards may be wrong."]],
    confusables: ["source-confusion"], links: [{ to: "source-confusion", type: "often works through" }, { to: "reconstruction", type: "slips into" }] });
  R("reconstruction", {
    evaluate: judge("Two sisters want to write down their grandfather's stories. One says, \"Record him once, now, before he tells them any more. Every telling changes them.\" The other says, \"Let him tell them as often as he likes. The stories are how he remembers.\"",
      "Whose plan would you follow?",
      "Picks a plan, and uses the idea that each telling is a rebuild",
      "Gives the best point for the other sister's plan",
      "Says what the stories are for, or when, your choice would change") });
  R("schema", {
    explain: { q: "Explain to a friend how knowing what a classroom is like can both help and spoil your memory of one." },
    evaluate: judge("A museum shows its new guides a script of what visitors usually ask. After a month, the guides describe their visitors quickly and clearly. A manager worries: \"They're telling me what's in the script, not who came in.\"",
      "Should the museum keep using the script?",
      "Takes a side, and says what the outline does to what the guides notice or recall",
      "Gives the outline's best benefit, or its worst cost, against your side",
      "Names a kind of visitor or a purpose for which your answer would change") });
  R("misinformation-effect", {
    explain: { q: "Explain to a friend how a question asked after an event can change what somebody remembers of it." },
    evaluate: judge("After a scuffle at a match, the coach brings all the players together to talk it over, so that everyone agrees on what happened. Then each of them writes a statement.",
      "Is talking it over first a good idea?",
      "Takes a side, and says how one player's detail could end up in another's memory",
      "Gives the best reason for doing it the other way",
      "Names a situation, or a purpose, where your answer would change") });
  L({ id: "Y1.6", n: 6, unit: "Y1.U1", title: "Memory is rebuilt, not replayed", kind: "explain",
    can: "Say how a memory gets details that were never there, and ask a question that doesn't add any.",
    concepts: ["reconstruction", "schema", "misinformation-effect"], main: "reconstruction", sittings: [2],
    prompt: { q: "Explain to a friend why remembering is more like rebuilding than replaying." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"You burned the biscuits at the spring fair,\" Ren says. \"The alarm went off, and I ran in with a wet towel.\" Kurenai puts down her cup. \"There was no alarm. And I was the one holding the towel.\" They look at each other. Each of them can see it perfectly." },
        { vote: { q: "What is going on?", options: ["One of them is lying", "One of them has forgotten it", "Both remember it, and somebody is wrong"] } },
        { self: { lab: "scene", t: "Read a short scene, then answer questions about it. Do it now, before the next page tells you what to look for." } }
      ] },
      { t: "The idea", blocks: [
        { h: "Not a recording: a rebuild" },
        { list: ["You don't store a film of your day.", "You store pieces: what it meant, a few details, how it felt.", "To remember, you put the scene together again from those pieces.", "Where a piece is missing, something likely goes in."] },
        { p: "Say you try to recall a café you sat in last week. Three things go into the picture:" },
        { table: { head: ["Where it comes from", "What it adds", "Was it there?"], rows: [["What you noticed", "a chipped blue cup", "Yes"], ["What cafés are usually like", "an apron on the barista", "You never looked"], ["What a friend said later", "\"that awful music\"", "You only heard it from her"]] } },
        { list: ["In your head, all three look the same.", "Nothing marks the apron as a guess."] },
        { h: "The outline that fills the gaps" },
        { p: "A schema is your outline of how something usually goes. You have one for cafés, lessons, birthdays and boss fights." },
        { fork: { from: "Your café schema", to: ["You recall the till. It was there.", "You \"recall\" the apron. It wasn't."], caption: "One outline, two effects. It helps you remember, and it helps you invent." } },
        { callout: { t: "This is mostly a good design", body: "You seldom need every detail of a day. You need what it meant. Rebuilding from the gist is quick, and it is usually close enough." } },
        { concepts: ["reconstruction", "schema"] }
      ] },
      { t: "The case", blocks: [
        { h: "Schemas at work" },
        { evidence: { tag: "robust", t: "A strange story grows familiar", body: "In Cambridge, Frederic Bartlett asked people to read a Native American story that was strange to them, then to retell it again and again as time passed. Their versions lost details, and odd parts turned into familiar ones: canoes could become boats. He counted very little. When two researchers repeated it in 1999, they did count, and distortion grew with time.", src: "Bartlett 1932; repeated by Bergman & Roediger 1999" } },
        { evidence: { tag: "robust", t: "The books that weren't there", body: "People waited for less than a minute in a room set up as a student's office. Then came a surprise: what was in it? They did best on the things an office should have. Some recalled books as well. There were no books.", src: "Brewer & Treyens 1981" } },
        { h: "A detail that arrives later" },
        { p: "Elizabeth Loftus and John Palmer showed students a film of a car crash. Some were asked how fast the cars were going when they \"smashed into\" each other. For others the words were \"hit\", or there was no question about speed. A week later: did you see any broken glass? There was none." },
        { table: { head: ["The question a week before", "Said yes, out of 50"], rows: [["\"smashed into\"", "16"], ["\"hit\"", "7"], ["no question about speed", "6"]] } },
        { list: ["One word, and more people remembered glass.", "But look at the rest: 34 of the 50 who heard \"smashed\" still said no."] },
        { evidence: { tag: "robust", t: "The misinformation effect", body: "In a later study, people watched slides of a car at a road sign. A question then mentioned the wrong sign. Of those who weren't misled, about three in four picked the right slide afterwards. Of those who were, about two in five did. Many studies since have found the effect, though its size varies a lot.", src: "Loftus & Palmer 1974, second experiment (the table above); Loftus, Miller & Burns 1978 (the sign)" } },
        { concepts: ["misinformation-effect"] }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"So memory is useless?\"" },
        { list: ["No. The gist is often right. It is the details that drift.", "What you saw clearly and cared about is harder to change.", "A study shows what can happen, not how often it happens in your life."] },
        { evidence: { tag: "robust", t: "A warning helps", body: "Across 25 studies, people were told afterwards that some of what they had heard might be wrong. On average that cut the effect to less than half. How much it helped differed a lot from study to study.", src: "Blank & Launay 2014, a review that adds up many studies" } },
        { h: "Is the first memory gone?" },
        { evidence: { tag: "debated", t: "Overwritten, or outvoted?", body: "People do report the later detail. Why is argued over. Some may never have noticed the real one, so they take what they are given. Some may hold both and pick the wrong one. When a test offered the real detail against a brand-new one, misled people did about as well as anyone.", src: "McCloskey & Zaragoza 1985; for a real change in memory, Loftus, Schooler & Wagenaar 1985" } },
        { evidence: { tag: "debated", t: "A whole event that never happened", body: "Researchers slipped a made-up story, being lost in a shopping centre as a child, in among true ones. They judged that about a quarter of people came to remember it, at least in part. A larger repeat in 2023 said 35%, but only 8% in full. Critics who went back through its answers say that even this is too high, and that some of those people may really have been lost. Others have defended it.", src: "Loftus & Pickrell 1995; Murphy and colleagues 2023; the critics, Andrews & Brewin 2024" } },
        { callout: { t: "Ask an open question", body: "\"What happened?\" adds nothing. \"What colour was his hat?\" adds a man and a hat. If you want somebody's memory and not your own, start open." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What do you do when you remember last week's lunch?", options: ["Play back a stored recording of it", "Find the whole memory or none of it", "Rebuild it from pieces and guesses"], a: 2,
        why: ["It can feel that way, but nothing like a film was stored.", "Memory is rarely all or nothing. You often get part of it, and fill in the rest.", "Some pieces were stored. Likely details fill the gaps, and they feel the same."] },
      { q: "Apply · You have told the story of the missed ferry ten times. You now clearly remember the captain waving. Your friend says she made that up as a joke, on the third telling. What is the best explanation?", options: ["The memory was fixed on the day, so she is mistaken", "Each telling rebuilt it, and her joke got in", "You must have been lying a little every time you told it"], a: 1, apply: true, concept: "reconstruction",
        why: ["A memory isn't fixed on the day. Ten tellings are ten chances for it to change.", "You rebuilt it each time from what you had, and by the fourth telling that included the wave.", "Lying needs you to know that it is false. You can see the captain as clearly as the ferry."] },
      { q: "Apply · A guest describes a child's birthday party: the cake, the candles, the balloons. The photos show no balloons at all. Where did they most likely come from?", options: ["Her outline of what parties usually have", "A different party that somebody described", "Her eyesight, which must have been poor"], a: 0, apply: true, concept: "schema",
        why: ["Balloons fit the outline, so they fill the gap without being noticed.", "It could happen, but nothing here says that anybody told her about another party.", "She didn't misread something in the room. There was nothing there to mistake for balloons."] },
      { q: "Apply · Your brother saw what happened in the canteen, and you didn't. You want what he remembers, with nothing added. What do you ask first?", options: ["\"How angry was the boy who pushed in?\"", "\"Which door did the tall boy leave by?\"", "\"What did you see happen in there?\""], a: 2, apply: true, concept: "misinformation-effect",
        why: ["It tells him that somebody pushed in, and that he was angry.", "It hands him a tall boy and an exit. If neither is right, both may stay.", "It takes nothing for granted. You can ask about details once he has told you his own."] },
      { q: "In the crash study, 16 of 50 who heard \"smashed\" said they saw glass, and 7 of 50 who heard \"hit\". What does that show?", options: ["Most people can be made to see things", "A single word can shift some answers", "Everyone stores the wording, not the film"], a: 1,
        why: ["Most didn't. 34 of the 50 who heard \"smashed\" said there was no glass.", "The film was the same. The word differed, and more people said yes to the glass.", "Then all 50 would have said yes. Most of them reported the film correctly."] },
      { q: "Which of these is still argued about?", options: ["Whether the later detail replaces the first memory", "Whether wording can shift what some people report", "Whether a clear warning makes any difference at all"], a: 0,
        why: ["The report changes. Whether the first memory is lost, was never stored or is only outvoted is still debated.", "That has been found again and again since the 1970s.", "Added up over 25 studies, warnings cut the effect to less than half on average."] }
    ],
    stories: "An unreliable narrator doesn't have to lie. Let two characters remember the same night, each sure of it, and let the reader notice the one detail that neither could have seen.",
    ref: "Remembering is rebuilding. Schemas fill the gaps with what is usual, and later questions can add what is false. The gist holds better than the details. Ask open questions first.",
    dialogue: { id: "Y1.6", title: "Who held the towel?", start: "a",
      nodes: {
        a: q("ren", "serious", "I can see myself holding that wet towel. How could I see it if it didn't happen?", [
          c("You rebuilt it, and it feels real.", ["rebuilt", "rebuil", "feels"], "b1", "You told Ren that a rebuilt memory feels like a real one."),
          c("Then it happened. You were there.", ["happened", "were there", "true"], "b2", "You trusted Ren's picture because it was so clear."),
          c("You've told that story too often.", ["told", "often", "telling"], "b1", "You pointed at the many tellings.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "I see my hands on it just as clearly. Which of us should give way?", [
          c("Neither. Clear isn't the same as right.", ["neither", "clear"], "c", "You said that a clear picture settles nothing."),
          c("The one who tells it more often.", ["more often", "tells", "telling"], "c", "You trusted the memory that had been told less."),
          c("Look for a photo from that day.", ["photo", "look", "picture"], "c", "You wanted something outside both their heads.")],
          c("", [], "c", "You weighed two clear memories.")),
        b2: q("kurenai", "thinking", "I was there too, and I see it in my own hands. What now?", [
          c("Then one clear picture must be wrong.", ["wrong", "one clear", "must be"], "c", "You saw that two clear memories can't both be right."),
          c("Maybe you both held a towel.", ["both", "maybe"], "c", "You looked for a story in which both are right.")],
          c("", [], "c", "You looked for a way out.")),
        c: q("ren", "thinking", "There's Mika. She was in the kitchen too. What do I ask her?", [
          c("\"I held the towel, didn't I?\"", ["didnt i", "i held"], "e2", "You let Ren ask with the answer in the question."),
          c("\"What do you remember about it?\"", ["what do you", "remember"], "e1", "You had Ren ask an open question."),
          c("\"Who was holding the towel?\"", ["who was", "holding"], "e3", "You had Ren ask who, but not whether.")],
          c("", [], "e1", "You chose Ren's question yourself.")),
        e1: end("kurenai", "pleased", "Good. Whatever she says will be hers. If she mentions a towel, that means something, because nobody gave it to her."),
        e2: end("ren", "conceding", "And if she says yes, I'll never know if she remembered it or I did. Fine. I'll ask again, properly. Except that now I've already said it."),
        e3: end("kurenai", "thinking", "Better: it doesn't say who. But it still hands her a towel. Ask what happened first, and save that one for later.")
      } }
  });

  M.spine();
})();

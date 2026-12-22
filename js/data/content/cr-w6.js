/* Kurenai OS — data/content/cr-w6.js (AUTHORED)
   Creatives · Writing, Unit 6: Character. Three lessons (W6.1–W6.3): want against need, a flaw shown
   by a choice, two people whose wants cannot both come true. The unit lives whole in this file: its
   notes and theory cards, its lessons and its project (the shape is data/creatives.js's, the block
   types are cr-w1.js's). Every example passage is original to KurenaiOS. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Structure", "Writing 7"], ["Revision", "Writing 8"], ["Flash fiction and VN scripts", "Writing 9"]];

  /* ================= W6.1 · Want against need ================= */
  C["creatives:W6.1"] = {
    pages: [
      { t: "Two things inside one person", blocks: [
        { p: "A character starts to feel real when two things inside them pull in different directions." },
        { list: ["WANT: what they are chasing. Ask them, and they could tell you.", "NEED: what would really help them. They can't see it yet, or they won't say it."] },
        { callout: { t: "This lesson's skill", body: "Give one person a want and a need that pull against each other." } },
        { p: "In Writing 3, a want lasted for one conversation. Here it can last for a whole story." },
        { callout: { t: "A tool, not a law", body: "Some good characters have no hidden need. They stay the same and change the people around them. Learn the tool first, so that leaving it out is a choice." } }
      ] },
      { t: "A want you could photograph", blocks: [
        { p: "A want works when a reader can tell whether it was won or lost." },
        { list: ["It has an object: a prize, a place, a person, a \"yes\".", "It has an edge: a date, a number, a last chance.", "The test: could you take a photo of the moment it comes true?"] },
        { pair: { before: "Nao wants to be helpful.", after: "Nao wants to deliver every order from her family's noodle shop by herself, right through festival week.", why: "The first can never be lost. The second can fail on a Thursday at six o'clock." } },
        { pair: { before: "Itsuki wants to be close to his brother again.", after: "Itsuki wants his brother to answer one message before New Year.", why: "One message, one date. We will know." } }
      ] },
      { t: "Finding the need", blocks: [
        { p: "You don't have to invent the need from nothing. It is hiding behind the want." },
        { steps: ["Write the want.", "Ask: why do they chase THIS? What are they afraid of without it?", "Write the need: the thing they would have to accept, say or let go of to stop being afraid."] },
        { ex: { label: "Nao, worked through", text: "Want: to deliver every order by herself, right through festival week.\n\nWhy that? When the last rider left, her father shut the shop for a month. She is afraid that if she looks tired, he will shut it for good.\n\nNeed: to say out loud that it is too much, and let someone carry half.", note: "The need is not a nicer want. It is the very thing the want was built to avoid." } }
      ] },
      { t: "Make them pull", blocks: [
        { p: "A want and a need can sit side by side and do nothing. They have to pull." },
        { ex: { label: "No pull", text: "Nao wants to win a cycle race. She needs to believe she is fast.", note: "Winning would give her both at once. There is nothing to choose." } },
        { ex: { label: "Pull", text: "Nao wants to manage every order alone. She needs to ask for help.", note: "Every bowl she delivers alone \"proves\" that she never has to ask. The want feeds itself and starves the need." } },
        { callout: { t: "The test", body: "Finish this line: \"The closer they get to the want, the less they…\" If the need fits in the gap, the two pull." } }
      ] },
      { t: "The moment they can't have both", blocks: [
        { p: "The reader can't see the pull until one moment offers both things at once." },
        { ex: { label: "Read this as a writer", text: "The bag on her left shoulder held four bowls. The one on her right held six. It was 6:52, and the hill was wet.\n\n\"I'm going that way,\" Itsuki said. He had his bike. He had both hands free. \"Give me one.\"\n\nNao's shoulder was shaking. She moved the strap so that he wouldn't see it.\n\n\"It's fine,\" she said. \"They're light.\"", note: "The want: to do it alone. The need: to say it is too much. The offer makes her pick, and nobody explains it." } },
        { steps: ["Put the want within reach.", "Let someone, or something, offer the need.", "Make it now: taking one means losing the other.", "Stop when they have picked."] },
        { callout: { t: "Read as a writer", body: "Think of a story you finished lately. What did the main character chase? What did they have to accept instead? One line each." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"The moment she can't have both\", often looks like. It passes this unit's check." },
        { beginner: { text: "Kaito opened the door. \"Oh, you're still here.\"\nSena put her arm over the page really fast. \"I'm just finishing,\" she said.\nHe looked for his coat and found it on a chair. \"Is that for the contest? Do you want me to look at it?\"\nSena wanted to say yes because the last page was wrong. She looked at the clock.\n\"No thanks, it's nearly done.\"\nHe said okay and left. She looked at the page and it was still wrong.", note: "It is plain, and one line explains what she would like to say. But the offer is real, she picks the want over the need, and the last line shows what it cost: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Want = what they chase, and could tell you.", "Need = what would help, and they can't see or say it.", "Clear want: an object and an edge. Could you photograph it?", "Behind the want is a fear. The need answers the fear.", "They pull if getting closer to one takes you away from the other.", "Show it in one moment that offers both."] }
      ] }
    ],
    flashcards: [
      ["What is a character's want?", "The thing they are chasing, which they could name if you asked them."],
      ["What is a character's need?", "What would really help them, which they can't see yet or refuse to say."],
      ["How can you test whether a want is clear enough?", "Imagine a photo of the moment it comes true. If you can't, add an object and a date."],
      ["What does it mean for a want and a need to pull?", "Each step towards the want makes the need harder to reach."],
      ["How can you find a need by looking at a want?", "Ask what fear sits behind the want. The need is what they'd have to accept, say or let go of to stop being afraid."],
      ["What kind of moment lets a reader see the pull?", "One that offers the want and the need at once, so that taking one means losing the other."],
      ["Must every character have a hidden need?", "No. Some stay the same and change the people around them. It's a tool, not a law."]
    ]
  };
  CR.lesson({ id: "W6.1", unit: "W6", title: "Want against need", min: 35, skill: "a want and a need that pull against each other",
    studies: [
      { id: "a", t: "Find the need", min: 10, tool: "desk",
        give: "Three people, what each one wants, and why", vary: "The NEED only: one sentence each, and one line that shows the pull",
        setup: "The wants below are fixed. For each person write two lines.\nNEED: one sentence. What would they have to accept, say or let go of?\nPULL: finish the line \"The closer they get to the want, the less they...\"\n\n1. Haru, 16, a goalkeeper.\nWant: to finish the season without letting in a single goal.\nBehind it: last year his one mistake lost the final. Nobody in the team has mentioned it to him since.\nNEED:\nPULL:\n\n2. Mrs Ogawa, 71, who repairs clocks.\nWant: to mend the old station clock by herself before it is replaced in March.\nBehind it: her husband built it. She has not opened his workshop since he died.\nNEED:\nPULL:\n\n3. Yuzu, 14, new at the school.\nWant: to be liked by everyone in her class by the end of the month.\nBehind it: at her old school she agreed with whatever her friends said. When she moved away, nobody wrote.\nNEED:\nPULL:\n" },
      { id: "b", t: "Make them pull", min: 10, tool: "desk",
        give: "Three people whose want and need go happily together", vary: "The WANT only: change it, so that chasing it makes the need harder",
        setup: "In each pair below, getting the want would also give the person what they need. Nothing pulls.\nKeep the NEED. Change only the WANT. Give it an object and a date or a limit.\n\n1. Riku, 17.\nNeed: to admit that he misses his father, who works abroad.\nWant now: to talk to his father more.\nNEW WANT:\nWhy it pulls now:\n\n2. Aki, 19.\nNeed: to stop answering for her little brother, and let him speak for himself.\nWant now: to hear what her brother thinks.\nNEW WANT:\nWhy it pulls now:\n\n3. Mr Hoshino, a teacher in his last year.\nNeed: to believe that the school will manage without him.\nWant now: to hand everything over and rest.\nNEW WANT:\nWhy it pulls now:\n" },
      { id: "c", t: "The moment she can't have both", min: 15, tool: "desk",
        give: "The person, her want, her need, the place and who walks in", vary: "The MOMENT only: about 120 words in which she has to pick",
        setup: "Write one moment, about 120 words, in which Sena can't have both.\n\nWho: Sena, 17. She draws a comic that nobody has ever seen.\nWant: to send a perfect first chapter to a contest. It closes at midnight tonight.\nNeed: to let someone see her work before it is perfect.\nWhere: the art room, 8:40 p.m. The last page is wrong, and she can't tell why.\nWho else: Kaito from the art club. He is good at this. He has come back for his coat.\n\nStart with Kaito at the door. Stop as soon as she has picked. Don't write down what she needs.\n\n---\n\n" }
    ],
    check: { skill: "The want and the need pull against each other", rows: ["Could the want be won or lost by a certain day?", "Does chasing the want make the need harder to reach?"],
      good: "Your needs may sound like lines from a poster (\"to believe in herself\"), and that is common at first. Pass if the want could be won or lost by a certain day, and chasing it makes the need harder to reach. Ignore whether the moment is moving, or beautifully described.",
      ignore: IGNORE } });

  CR.spine();
})();

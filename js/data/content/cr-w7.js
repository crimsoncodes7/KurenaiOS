/* Kurenai OS — data/content/cr-w7.js (AUTHORED)
   Creatives · Writing, Unit 7: Structure. Three lessons (W7.1–W7.3): three acts as pressure,
   kishotenketsu, the shape of one light-novel volume. The unit lives whole in this file: its notes
   and theory cards, its lessons and its project (the shape is data/creatives.js's, the block types
   are cr-w1.js's). Every example passage is original to KurenaiOS; Nao is Unit 6's. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Revision", "Writing 8"], ["Flash fiction and VN scripts", "Writing 9"]];

  /* ================= W7.1 · Three acts as pressure ================= */
  C["creatives:W7.1"] = {
    pages: [
      { t: "Structure is pressure", blocks: [
        { p: "Structure isn't a form to fill in. It is how the pressure on a character grows until they have to choose." },
        { list: ["ACT 1, about the first quarter: normal life breaks, and the way back is locked.", "ACT 2, about half: they try, and every try costs more.", "ACT 3, the last quarter: one last choice, and what comes of it."] },
        { callout: { t: "This lesson's skill", body: "Make each event happen BECAUSE of the last one, and make each one cost more." } },
        { callout: { t: "A guide, not a ruler", body: "Film-writing books made the three acts famous, and novels, manga and games borrow them. \"A quarter, a half, a quarter\" is a rough feel. A short story may begin with the door already locked." } }
      ] },
      { t: "So and but, never \"and then\"", blocks: [
        { p: "Tell your story to a friend in one breath. Listen to the words that join the events." },
        { ex: { label: "And then", text: "The delivery rider leaves, and then Nao delivers the orders, and then a customer complains, and then it rains, and then the festival opens.", note: "Five things happen. You could shuffle them and nobody would notice." } },
        { ex: { label: "So, but", text: "The rider leaves in festival week, SO Nao says she can do every order herself. BUT the festival poster already promises eighty bowls, SO she can't turn anyone down. She keeps up, BUT only by hiding a complaint, SO nobody knows how tired she is when the hill gets wet.", note: "Now each event pushes the next one. Take one out and the rest falls down." } },
        { steps: ["List your events, one a line.", "Between each pair, write SO, BUT or AND THEN.", "At each AND THEN, ask what would make the second event the first one's fault. Change that."] }
      ] },
      { t: "The door that locks", blocks: [
        { p: "Act 1 ends when the character can't go back to normal, even if they want to." },
        { pair: { before: "Nao decides to do the deliveries.", after: "Nao tells the festival committee yes. By morning the poster is up outside the station: eighty bowls, hot, by nine.", why: "A decision in her head can be undone in her head. A poster can't." } },
        { list: ["A promise made in public.", "Something broken that can't be mended.", "Something found out that can't be forgotten.", "A clock that has started."] },
        { callout: { t: "The test", body: "Could they go home tonight, say nothing, and find everything the same tomorrow? If so, the door is still open." } }
      ] },
      { t: "Three steps up", blocks: [
        { p: "The middle sags when every problem is the same size. Give each step a price, and let the prices rise." },
        { ex: { label: "Nao's middle, with its prices", text: "Monday. She takes every order herself, and it works.\nIt costs: sleep.\n\nWednesday. She is tired, SO one bowl arrives cold. The customer complains, and she hides the note.\nIt costs: her father's trust. He doesn't know it yet.\n\nFriday. Itsuki offers to help, BUT saying yes would mean telling him about the note. She sends him away.\nIt costs: her friend.\n\nSaturday, 6:52 p.m. She is alone, SO the bags are too heavy, and the bike goes over on the hill.\nIt costs: the bike, with forty bowls still to go.", note: "Sleep, then trust, then a friend, then the thing she was doing it all for." } },
        { callout: { t: "Not louder. Closer.", body: "Rising pressure doesn't need an explosion. It needs to cost something they care about more than the last thing." } }
      ] },
      { t: "The last choice", blocks: [
        { p: "Act 3 is one choice between two doors. The whole story has been making it hard." },
        { ex: { label: "Read this as a writer", text: "Nao stood in the middle of the street with her helmet still on. Sixty people were eating, or waiting to eat, and not one of them was looking at her.\n\nShe could go in and tell her father it was over. Nobody else would ever have to know.\n\n\"Excuse me,\" she said. Nobody turned round. She took a breath that hurt.\n\n\"I can't do this on my own!\"", note: "Her want (do it alone) and her need (say it is too much) meet here. She picks the door she has been walking away from since Monday." } },
        { list: ["The ending comes from what they CHOOSE, not from luck.", "Luck may start the trouble. If luck also ends it, the pressure leaks away for nothing.", "After the choice, show quickly what came of it, and stop."] },
        { callout: { t: "Read as a writer", body: "Take a film or a series you know well. When does the door lock? What is the last choice? One line each." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"Three steps up\", often looks like. It passes this unit's check." },
        { beginner: { text: "Step 1: Minato asks two friends to be in the band, so they have to practise, but none of them can really play.\nIt costs: all his evenings.\nStep 2: So he borrows his sister's guitar, but he doesn't tell her what it's for, and she finds out.\nIt costs: his sister trusting him.\nStep 3: But they still sound bad, so he shouts at his friend, and the friend quits. And then the amp breaks.\nIt costs: his friend, and the amp.", note: "The broken amp is an \"and then\": pure bad luck, so it could go. The other steps cause each other, and the price climbs from evenings to a friend: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Act 1: normal breaks, the door locks.", "Act 2: each try costs more.", "Act 3: one last choice, and what comes of it.", "Join events with SO or BUT.", "Locked = they can't go home tonight and forget it.", "Luck may start trouble. It shouldn't end it."] }
      ] }
    ],
    flashcards: [
      ["What does Act 1 have to do before it ends?", "Break normal life, and lock the way back, so the character can't simply go home and forget it."],
      ["Which two words join events that cause each other?", "\"So\" and \"but\". \"And then\" only puts them in a row."],
      ["How can you test whether a character is past the point of no return?", "Ask: could they go home tonight, say nothing, and find everything the same tomorrow? If not, the door is locked."],
      ["What keeps the middle of a story from sagging?", "Each step costs the character something they care about more than the last thing they lost."],
      ["Does rising pressure mean bigger, louder events?", "No. It means a higher price for this person. Losing a friend can weigh more than an explosion."],
      ["Why does an ending that comes from luck feel weak?", "The pressure leaks away for nothing. The ending should come from what the character chooses."],
      ["What does Act 3 turn on?", "One last choice between two doors, which everything before it has made hard."]
    ]
  };
  CR.lesson({ id: "W7.1", unit: "W7", title: "Three acts as pressure", min: 40, skill: "events that cause each other and cost more each time",
    studies: [
      { id: "a", t: "So and but", min: 10, tool: "desk",
        give: "Seven events, in order, joined by \"and then\"", vary: "The JOINS only: every \"and then\" becomes a \"so\" or a \"but\"",
        setup: "Here is a story joined by \"and then\". Tell it again so that every join is SO or BUT. You may add a few words to say why something happened. Don't add new events, and keep the order.\n\nToma borrows his teacher's umbrella without asking,\nand then the wind breaks it,\nand then he goes to a shop to buy the same one,\nand then the shop has it only in red,\nand then he tries to mend the old one,\nand then he misses the last bus,\nand then he sees his teacher at the bus stop, standing in the rain.\n\n---\n\n" },
      { id: "b", t: "Lock the door", min: 10, tool: "desk",
        give: "Three people, what each one wants, and a way home that is still open", vary: "ONE event each: two or three sentences, after which nobody can go back to normal",
        setup: "Each person below could still go home and forget all about it. For each one, write ONE event, in two or three sentences, that locks the door behind them. It should happen because of what they want, not out of the blue.\n\n1. Fumi, 16, sings only when the music room is empty.\nShe wants: to sing on a stage once before she leaves school.\nThe door is open because: nobody knows.\nThe event that locks it:\n\n2. Kenji, 45, works in an office.\nHe wants: to open a very small bakery.\nThe door is open because: he has only looked at the empty shop through its window.\nThe event that locks it:\n\n3. Rei, 17, keeps finding drawings in her locker.\nShe wants: to know who is leaving them.\nThe door is open because: she could throw them away and say nothing.\nThe event that locks it:\n" },
      { id: "c", t: "Three steps up", min: 15, tool: "desk",
        give: "The beginning, the locked door and the last choice", vary: "The MIDDLE only: three events, each caused by the one before, each with a higher price",
        setup: "The beginning and the end are fixed. Write the three steps between them, one or two sentences each. Each step happens because of the one before (SO or BUT). Each one costs Minato more than the last.\n\nThe beginning: Minato, 17, tells his whole class that his band will play at the school festival. He doesn't have a band.\nThe locked door: his teacher has already printed it in the programme. Saturday, 3 p.m.\n\nStep 1:\nIt costs:\n\nStep 2:\nIt costs:\n\nStep 3:\nIt costs:\n\nThe last choice: Saturday, 2:55 p.m. Minato is behind the curtain, holding a guitar that isn't his. He can run, or he can walk out and tell three hundred people the truth.\n" }
    ],
    check: { skill: "Each event is caused by the last one, and costs more", rows: ["Does each event happen because of the one before it?", "Does each step cost more, or leave less of a way back?"],
      good: "One or two of your events will still be plain bad luck, and that's normal. Pass if most of them are joined by \"so\" or \"but\", and each step costs more or leaves less of a way back. Ignore whether the plot is original, and how nicely each event is written.",
      ignore: IGNORE } });

  CR.spine();
})();

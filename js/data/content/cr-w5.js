/* Kurenai OS — data/content/cr-w5.js (AUTHORED)
   Creatives · Writing, Unit 5: The scene. Three lessons (W5.1–W5.3) and the unit's project, WHOLE
   in this one file (loaded on first use), laid out as cr-w4.js. The block types are cr-w1.js's
   (KOS.crTopic). Every example passage is original to KurenaiOS.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Deep characterisation", "Writing 6"], ["Story structure", "Writing 7"], ["Revision and polish", "Writing 8"]];

  /* ================= W5.1 · A scene is a change ================= */
  C["creatives:W5.1"] = {
    pages: [
      { t: "Something is different at the end", blocks: [
        { ex: { label: "Not a scene yet", text: "Sora went to the music room and practised for an hour. The sun came in. He packed up his trumpet and went home.", note: "Things happen, but nothing changes. He could do the same tomorrow." } },
        { ex: { label: "The same hour, with a change in it", text: "Sora goes to the music room to practise in secret. The band captain is already there. She has been listening through the wall all week, and she has put his name down for the solo.", note: "He went in hidden. He comes out found." } },
        { p: "Compare the first moment with the last. Is anything different? It can be what someone has, what they know, what they have decided, or how two people stand with each other." },
        { callout: { t: "This lesson's skill", body: "A scene TURNS: by the end something has changed, and it can't be quietly put back." } },
        { p: "Every scene has three working parts: a goal, an obstacle and a turn." }
      ] },
      { t: "The goal: somebody wants something now", blocks: [
        { p: "In Writing 3 each speaker wanted something. A scene has one MAIN want, and it usually belongs to the person whose eyes we are behind." },
        { list: ["It is small enough to be won or lost in the next few minutes.", "You could film it: get, find, hide, stop, ask, tell.", "It matters to THEM, even if it looks silly to us."] },
        { pair: { before: "Mei wants to be happy.", after: "Mei wants to get her phone back before the bell.", why: "You could film the second one, and we will soon know whether she manages it." } },
        { pair: { before: "Ren wants Aoi to like him.", after: "Ren wants Aoi to take his spare ticket.", why: "The big want is still there, inside a small one that we can watch." } }
      ] },
      { t: "The obstacle: something pushes back", blocks: [
        { p: "If they simply get it, there is no scene. Something has to be in the way." },
        { list: ["Another person, who wants something else.", "A thing or a place: a locked door, a clock, the last bus.", "Themselves: they can't quite bring themselves to say it."] },
        { pair: { before: "Mei went to the staff room and got her phone back.", after: "Mei's phone was on the desk, and on the phone was Mr Sato's elbow.", why: "The want is in sight and out of reach. Now she has to try something." } },
        { steps: ["They try the obvious thing. It doesn't work.", "They try something harder, or braver, or more honest.", "That second try brings on the turn."] },
        { callout: { t: "Two tries", body: "One try can feel too easy, and four can drag. Two is a good size for a short scene." } }
      ] },
      { t: "The turn: the moment it changes", blocks: [
        { p: "A plain yes or a plain no closes the door. A turn leaves something behind. Four useful kinds, all for Mei and her phone:" },
        { list: ["YES, BUT: she gets it back, and has to stay behind every day for a week.", "NO, AND: he keeps it, and now he wants to see her parents.", "SHE FINDS OUT: the phone on the desk isn't hers.", "SHE DECIDES: it rings, she sees who it is, and she leaves it there."] },
        { pair: { before: "Mr Sato gave the phone back and Mei was pleased.", after: "Mr Sato held out the phone. \"It's been ringing,\" he said. \"Your mother. Eleven times.\"", why: "She gets what she came for, and wishes she hadn't. One line turned it." } },
        { callout: { t: "Small is fine", body: "Nobody has to die or confess. A letter that goes back into a pocket is a turn." } }
      ] },
      { t: "Four lines before you write", blocks: [
        { p: "Plan a scene in four lines. If you can't fill in TURN, you have a moment, not a scene yet." },
        { ex: { label: "The plan", text: "WANT: Mei wants her phone back before the bell.\nIN THE WAY: Mr Sato is marking, with his elbow on it.\nTURN: It has been ringing. Her mother, eleven times.\nAFTER: She came for the phone. Now she is afraid of it.", note: "One line each, no style needed. This is for you." } },
        { ex: { label: "The scene", text: "Mei's phone was on the desk, and on the phone was Mr Sato's elbow.\n\n\"I've come to say sorry,\" she said.\n\n\"Good.\" He turned over a page and went on marking.\n\nFour minutes to the bell. \"I'll hand it in myself tomorrow. Every morning. All week.\"\n\nHis pen stopped. He moved his elbow, looked at the screen, and held the phone out to her.\n\n\"It's been ringing,\" he said. \"Your mother. Eleven times.\"\n\nMei didn't take it.", note: "A want, two tries (sorry, then an offer), the turn, and one line after it." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Write the turn\", where Hana has come to a neighbour's door for her cat. It passes this unit's check." },
        { beginner: { text: "The cat came running out. It was Button! Hana picked him up and he purred. But he was fatter and he had a new collar with a bell on it.\n\"I thought he was lonely,\" Mr Ogawa said, \"because I was lonely.\"\nHana felt sorry for him. She said Button could visit on Sundays.", note: "\"I was lonely\" says the feeling straight out, and it all ties up very fast. But she came to take her cat away and she ends up sharing him, and you can point to where it changes (the new collar): a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["A scene = something is different at the end.", "Goal: small, soon, and you could film it.", "Obstacle: a person, a thing or themselves.", "Two tries, the second one harder.", "Turn: yes but · no and · finds out · decides.", "Plan in four lines: WANT, IN THE WAY, TURN, AFTER."] }
      ] }
    ],
    flashcards: [
      ["What makes a scene more than a list of events?", "Something changes. The last moment is different from the first, and it can't be quietly put back."],
      ["What are the three working parts of a scene?", "A goal, an obstacle and a turn."],
      ["Why is \"She wants to be happy\" a weak goal for one scene?", "It can't be won or lost in a few minutes, and you couldn't film it. \"She wants her phone back before the bell\" can."],
      ["Name three kinds of obstacle a scene can use.", "Another person who wants something else, a thing or a place, and the character themselves."],
      ["What does a \"yes, but\" turn do?", "They get what they wanted, and it comes with a cost or a surprise."],
      ["Besides \"yes, but\" and \"no, and\", what two other turns work well?", "The character finds something out, or the character decides something."],
      ["What four lines plan a scene?", "The want, what is in the way, the turn, and what is different after."]
    ]
  };
  CR.lesson({ id: "W5.1", unit: "W5", title: "A scene is a change", min: 30, skill: "a scene with a goal, an obstacle and a turn",
    studies: [
      { id: "a", t: "Find the turn", min: 8, tool: "desk",
        give: "A short scene, every word written", vary: "Where three LABELS go, and two sentences that say what changed",
        setup: "Put [GOAL], [OBSTACLE] and [TURN] at the start of the line where each one first shows. Then finish the two sentences at the bottom. Change nothing else.\n\nThere is more than one good place for [TURN]. Choose one and be ready to say why.\n\nYui had the letter in her pocket. One envelope, one sentence: I am leaving the rowing club. She only had to put it in Captain Mori's hand and go.\n\nThe boathouse lights were still on. Captain Mori was on her back under the old boat, sanding.\n\n\"Can I give you something?\" Yui said.\n\n\"Hold this first.\" A torch came out from under the boat. Yui held it.\n\n\"It's only a letter.\"\n\n\"Left a bit. Good.\" The sanding went on. \"We can't afford a new boat, so I'm mending this one. I've put you in the front seat. Have a look, your name's on it.\"\n\nYui moved the torch. The paint was still wet.\n\nShe pushed the letter back down into her pocket and held the light steady.\n\nAt the start, Yui \nAt the end, Yui \n" },
      { id: "b", t: "Yes, but. No, and.", min: 8, tool: "desk",
        give: "Three scenes with the want and the obstacle decided", vary: "The TURN only: one \"yes, but\" and one \"no, and\" for each, in a line apiece",
        setup: "Each scene below has a want and an obstacle. Give it two different turns, one line each.\nYES, BUT = they get it, and it costs or surprises them.\nNO, AND = they don't get it, and something else changes too.\n\n1. WANT: Nao wants to give back a borrowed violin before anyone sees the crack in it.\nIN THE WAY: the owner is at home, and asks her to play something.\nYES, BUT: \nNO, AND: \n\n2. WANT: Kaito wants the last free seat on the night bus.\nIN THE WAY: a woman has paid for that seat too, for her cello.\nYES, BUT: \nNO, AND: \n\n3. WANT: Aoi wants to tell her sister who really broke the vase.\nIN THE WAY: her sister has just said sorry for breaking it.\nYES, BUT: \nNO, AND: \n" },
      { id: "c", t: "Write the turn", min: 10, tool: "desk",
        give: "A scene written right up to the edge of its turn", vary: "The TURN: three to six sentences that change things, and stop",
        setup: "This scene has a goal and an obstacle. Write its TURN in three to six sentences, then stop. Change nothing above it.\n\nHana had seen the tail in Mr Ogawa's window on Monday, on Tuesday and again this morning. She rang the bell.\n\n\"I think you have my cat,\" she said.\n\n\"I have a cat,\" said Mr Ogawa. He held the door so that she could see one of his slippers and nothing else.\n\n\"Grey. White feet. He's been gone three weeks.\"\n\n\"Lots of cats are grey.\"\n\n\"His name's Button. He comes when you shake a tin.\" She had brought the tin. She shook it.\n\nSomewhere in the house, something jumped down off something. Mr Ogawa closed his eyes.\n\n" }
    ],
    check: { skill: "The scene turns", rows: ["Can you point to the line where things change?", "Is something different at the end from how it was at the start?"],
      good: "Your turn may be small, sudden or a bit convenient. That is fine. Pass if you can put your finger on the line where it changes, and the last moment isn't the same as the first. Ignore how deep the people are and how it would fit a longer story's structure: those are later units.",
      ignore: IGNORE } });

  CR.spine();
})();

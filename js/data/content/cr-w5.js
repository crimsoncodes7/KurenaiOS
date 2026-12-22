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
        { ex: { label: "The same hour, with a change in it", text: "Sora went to the music room to practise in secret. The band captain was already there. She had been listening through the wall all week, and she had put his name down for the solo.", note: "He went in hidden. He came out found." } },
        { p: "Compare the first moment with the last. Is anything different? It can be what someone has, what they know, what they have decided, or how two people stand with each other." },
        { callout: { t: "This lesson's skill", body: "A scene TURNS: by the end something has changed, and it can't be quietly put back." } },
        { p: "In this unit a scene is built from three working parts: a goal, an obstacle and a turn." },
        { p: "It is the most useful shape to learn first, not the only one. Stories have quiet pages too, and in Writing 7 you will meet a turn that needs no obstacle." }
      ] },
      { t: "The goal: somebody wants something now", blocks: [
        { p: "In Writing 3 each speaker wanted something. A scene has one MAIN want, and it usually belongs to the person whose eyes we are behind." },
        { list: ["It is small enough to be won or lost in the next few minutes.", "You could film it: get, find, hide, stop, ask, tell.", "It matters to THEM, even if it looks silly to us."] },
        { pair: { before: "Mei wants to be happy.", after: "Mei wants to get her phone back before the bell.", why: "You could film the second one, and we will soon know whether she manages it." } },
        { pair: { before: "Ren wants Aoi to like him.", after: "Ren wants Aoi to take his spare ticket.", why: "The big want is still there, inside a small one that we can watch." } }
      ] },
      { t: "The obstacle: something pushes back", blocks: [
        { p: "If they simply get it, there is nothing to watch. So put something in the way." },
        { list: ["Another person, who wants something else.", "A thing or a place: a locked door, a clock, the last bus.", "Themselves: they can't quite bring themselves to say it."] },
        { pair: { before: "Mei went to the staff room and got her phone back.", after: "Mei's phone was on the desk, and on the phone was Mr Sato's elbow.", why: "The want is in sight and out of reach. Now she has to try something." } },
        { steps: ["They try the obvious thing. It doesn't work.", "They try something harder, or braver, or more honest.", "That second try brings on the turn."] },
        { callout: { t: "Two tries", body: "One try can feel too easy, and four can drag. Two is a good size for a short scene." } }
      ] },
      { t: "The turn: the moment it changes", blocks: [
        { p: "A plain yes or a plain no closes the door. A turn leaves something behind. Four useful kinds, all for Mei and her phone:" },
        { list: ["YES, BUT: she gets it back, and has to stay behind every day for a week.", "NO, AND: he keeps it, and now he wants to see her parents.", "SHE FINDS OUT: the phone on the desk isn't hers.", "SHE DECIDES: it rings, she sees who it is, and she leaves it there."] },
        { pair: { before: "Mr Sato gave the phone back and Mei was pleased.", after: "Mr Sato held out the phone. \"It's been ringing,\" he said. \"Your mother. Eleven times.\"", why: "She gets what she came for, and wishes she hadn't. One line turned it." } },
        { callout: { t: "Small is fine", body: "Nobody has to die or confess. Somebody deleting a message that took them an hour to write is a turn." } }
      ] },
      { t: "Four lines before you write", blocks: [
        { p: "Plan a scene in four lines. If you can't fill in TURN, you have a moment, not a scene yet." },
        { ex: { label: "The plan", text: "WANT: Mei wants her phone back before the bell.\nIN THE WAY: Mr Sato is marking, with his elbow on it.\nTURN: It has been ringing. Her mother, eleven times.\nAFTER: She came for the phone. Now she is afraid of it.", note: "One line each, no style needed. This is for you." } },
        { ex: { label: "The scene", text: "Mei's phone was on the desk, and on the phone was Mr Sato's elbow.\n\n\"I've come to say sorry,\" she said.\n\n\"Good.\" He turned over a page and went on marking.\n\nFour minutes to the bell. \"I'll hand it in myself tomorrow. Every morning. All week.\"\n\nHis pen stopped. He moved his elbow, looked at the screen, and held the phone out to her.\n\n\"It's been ringing,\" he said. \"Your mother. Eleven times.\"\n\nMei didn't take it.", note: "A want, two tries (sorry, then an offer), the turn, and one line after it." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Write the turn\", where Hana has come to a neighbour's door for her cat. It passes this unit's check." },
        { beginner: { text: "Button came running out and Hana picked him up and he purred. But he was fatter and he had a new collar with a bell on it.\n\"I thought he was lonely,\" Mr Ogawa said, \"because I was lonely.\"\nHana felt sorry for him. She said Button could visit on Sundays.", note: "\"I was lonely\" says the feeling straight out, and it all ties up very fast. But she came to take her cat away and she ends up sharing him, and you can point to where it changes (the new collar): a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["A scene = something is different at the end.", "Goal: small, soon, and you could film it.", "Obstacle: a person, a thing or themselves.", "Two tries, the second one harder.", "Turn: yes but · no and · finds out · decides.", "Plan in four lines: WANT, IN THE WAY, TURN, AFTER."] }
      ] }
    ],
    flashcards: [
      ["What makes a scene more than a list of events?", "Something changes. The last moment is different from the first, and it can't be quietly put back."],
      ["Name the three working parts of a scene that turns.", "A goal, an obstacle and a turn."],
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
        setup: "Each scene below has a want and an obstacle. Give it two different turns, one line each.\nYES, BUT = they get it, and it costs or surprises them.\nNO, AND = they don't get it, and something else changes too.\n\n1. WANT: Nao wants to give back a borrowed violin before anyone sees the crack in it.\nIN THE WAY: the owner is at home, and asks her to play something.\nYES, BUT: \nNO, AND: \n\n2. WANT: Kaito wants the only empty seat on the night bus.\nIN THE WAY: a woman has paid for that seat too, for her cello.\nYES, BUT: \nNO, AND: \n\n3. WANT: Aoi wants to tell her sister who really broke the vase.\nIN THE WAY: her sister has just said sorry for breaking it.\nYES, BUT: \nNO, AND: \n" },
      { id: "c", t: "Write the turn", min: 10, tool: "desk",
        give: "A scene written right up to the edge of its turn", vary: "The TURN: three to six sentences that change things, and stop",
        setup: "This scene has a goal and an obstacle. Write its TURN in three to six sentences, then stop. Change nothing above it.\n\nHana had seen the tail in Mr Ogawa's window on Monday, on Tuesday and again this morning. She rang the bell.\n\n\"I think you have my cat,\" she said.\n\n\"I have a cat,\" said Mr Ogawa. He held the door so that she could see one of his slippers and nothing else.\n\n\"Grey. White feet. He's been gone three weeks.\"\n\n\"Lots of cats are grey.\"\n\n\"His name's Button. He comes when you shake a tin.\" She had brought the tin. She shook it.\n\nSomewhere in the house, something jumped down off something. Mr Ogawa closed his eyes.\n\n" }
    ],
    check: { skill: "The scene turns", rows: ["Can you point to the line where things change?", "Is something different at the end from how it was at the start?"],
      good: "Your turn may be small, sudden or a bit convenient. That is fine. Pass if you can put your finger on the line where it changes, and the last moment isn't the same as the first. Ignore how deep the people are and how it would fit a longer story's structure: those are later units.",
      ignore: IGNORE } });

  /* ================= W5.2 · In late, out early ================= */
  C["creatives:W5.2"] = {
    pages: [
      { t: "The long walk to the door", blocks: [
        { p: "Beginners often start a scene at breakfast. The reader has to sit through the journey before anything happens." },
        { ex: { label: "Too early", text: "Haruka woke at seven. She had toast. She put on her coat, because it was cold, and walked to the station, where she waited six minutes for the train. She got off at Minami and climbed the hill to the hospital. She asked at the desk and took the lift to the fourth floor. She knocked and went in.\n\n\"Grandpa,\" she said, \"who is the woman in this photo?\"", note: "59 words of travel, and then the scene starts." } },
        { ex: { label: "In late", text: "\"Grandpa,\" said Haruka, before she had even sat down by his hospital bed, \"who is the woman in this photo?\"", note: "The hospital, the hurry and the want, all at once. We don't miss the toast." } },
        { callout: { t: "This lesson's skill", body: "Start as late as you can. Stop as soon as you can." } },
        { p: "It's a habit, not a law. Some stories open slowly on purpose, to build dread or calm. Learn the quick way first, so that slow is a choice." }
      ] },
      { t: "Finding the late door", blocks: [
        { p: "The late door is the last moment before the want meets the obstacle." },
        { steps: ["Find the first line where somebody or something pushes back.", "Go back one or two lines from there.", "Start the scene at that point and cut everything above it.", "Read it again. Is there anything the reader now badly needs?"] },
        { pair: { before: "Ren got up early, practised on the bus what he was going to say, and reached the bookshop at nine. He went in and said hello to the owner.", after: "\"We're not hiring,\" said the owner, before Ren had let go of the bookshop door.", why: "The first line holds the want (a job) and the obstacle (no)." } },
        { h: "Three openings that are already late" },
        { list: ["A line of speech from the middle of the argument.", "An action that is half done.", "A thing that is in the wrong place."] }
      ] },
      { t: "Late, but not lost", blocks: [
        { p: "Within the first few lines the reader needs to know three things: who, where, and what somebody wants. Pack them into an action instead of explaining them." },
        { pair: { before: "Mei worked in her aunt's flower shop on Saturdays. Her aunt was very strict about being late, and today Mei was late.", after: "Mei tied her apron with one hand and turned the flower shop's clock back five minutes with the other. Her aunt was already on the stairs.", why: "The job, the place, the strict aunt and the want (not to be caught) are all in what she does." } },
        { callout: { t: "How to tell you came in TOO late", body: "If a reader would have to stop and ask who is talking, or where they are, you cut too much. Put back one line, not a page." } }
      ] },
      { t: "Leaving early", blocks: [
        { p: "Once it has turned, a short scene has usually done its job, even if the people in it go on talking. Four things to cut:" },
        { list: ["Goodbyes and thank-yous.", "The walk home.", "The thought that explains what it all meant.", "Everybody agreeing with each other."] },
        { pair: { before: "\"It's been ringing,\" he said. \"Your mother. Eleven times.\" Mei took the phone and thanked him. In the corridor she thought about how worried she was, and then she rang her mother back.", after: "\"It's been ringing,\" he said. \"Your mother. Eleven times.\" Mei didn't take it.", why: "The turn lands, and one small action shows that it landed. The reader carries on without you." } },
        { p: "Good last lines are usually an action, a thing or a line of speech. A thought that explains is usually one line too many." },
        { callout: { t: "Where to see it", body: "Look at the last line of a chapter in a light novel you like. It often stops on the very thing that makes you turn the page." } }
      ] },
      { t: "Both doors at once", blocks: [
        { ex: { label: "Before", text: "The bell for lunch went at twelve. Sora queued for a curry bun, paid for it and looked for somewhere to sit. He saw Yui by the window. He had been meaning to talk to her since Monday. He walked over and sat down.\n\n\"You took my name off the list,\" he said.\n\n\"You said you couldn't sing.\"\n\n\"I said I was scared to.\"\n\nYui looked at him for a moment. Then she got a pen out of her bag and held it out.\n\nSora smiled and thanked her. He realised that he should have been honest from the start. They finished their lunch and talked about the concert, and then the bell went and they walked back to class.", note: "120 words." } },
        { ex: { label: "After", text: "\"You took my name off the list,\" said Sora, and he put his lunch tray down opposite hers.\n\n\"You said you couldn't sing.\"\n\n\"I said I was scared to.\"\n\nYui looked at him for a moment. Then she got a pen out of her bag and held it out.", note: "49 words, and nothing we needed has gone. The lunch tray was added: it tells us where we are." } },
        { p: "The middle didn't change at all. Only the doors moved." }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Both doors\", which asks for the first two and last two sentences of two scenes. It passes this unit's check." },
        { beginner: { text: "1. FIRST: \"I've lost my wallet,\" Jun told the bus driver. \"That's what the last one said,\" said the driver.\nLAST: \"Sit at the front and talk to me so I don't fall asleep,\" the driver said. Jun sat down and the bus drove away into the night.\n2. FIRST: It was a cold day in December and Rin was at her grandmother's house. She asked her to write down the recipe for the soup.\nLAST: Grandma held the pen but she didn't write anything. Rin took the pen and said she would do it.", note: "The second opening warms up with the weather, and \"into the night\" is one phrase too many. But somebody wants something by the second sentence each time, and both stop soon after the turn: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Late door: just before the want meets the obstacle.", "Cut the waking up, the breakfast and the journey there.", "First few lines: who, where, what they want, packed into an action.", "Reader lost? Put back ONE line.", "Early door: one line after the turn, two at most.", "Cut goodbyes, walks home and the moral.", "End on an action, a thing or a line of speech."] }
      ] }
    ],
    flashcards: [
      ["What does \"in late, out early\" mean for a scene?", "Start just before the want meets the obstacle, and stop just after the turn."],
      ["How do you find the latest place a scene can start?", "Find the first line where something pushes back, go back a line or two, and start there."],
      ["Which three things does a reader need in a scene's first few lines?", "Who it is, where they are, and what somebody wants."],
      ["How can you tell you have started a scene too late?", "A reader would have to stop and ask who is talking or where they are. Put back one line."],
      ["What usually needs cutting after the turn?", "Goodbyes, the walk home, everyone agreeing, and the thought that explains what it meant."],
      ["What makes a good last line for a scene?", "An action, a thing or a line of speech, rather than a thought that explains."],
      ["You need the reader to know that a character's aunt is strict. How can you do it without explaining?", "Put it in an action: the niece, late for work, turns the clock back before her aunt comes down."]
    ]
  };
  CR.lesson({ id: "W5.2", unit: "W5", title: "In late, out early", min: 30, skill: "a scene that starts late and stops early",
    studies: [
      { id: "a", t: "Cut the run-up", min: 6, tool: "desk",
        give: "A finished scene with a long run-up in front of it", vary: "Where it STARTS: cut from the front only, and add back one line at most",
        setup: "This scene starts far too early. Cut from the FRONT only. You may write one new line to stop the reader getting lost. Change nothing from \"I'd like a job\" onwards.\n\nTakumi set his alarm for five but was awake before it. He washed, ate half a rice ball and fed the dog. It was still dark. He cycled along the river, past the school and the closed shops, and over the bridge. The fish market was already busy. He locked up his bike, walked past the crab stall and the squid stall, and found the one with the blue roof. His father had worked there once, before he went away. Takumi had never been there on his own. He waited for two customers to finish.\n\n\"I'd like a job,\" he told the man.\n\n\"You're Kenji's boy.\" The man didn't stop gutting the fish. \"No.\"\n\n\"You don't know what I can do.\"\n\n\"I know what he did. He owed me two months' work and a van.\"\n\nTakumi took off his jacket, hung it on the hook by the ice, and picked up the other knife.\n\n\"Then I'll start with the two months,\" he said.\n" },
      { id: "b", t: "Cut the goodbye", min: 6, tool: "desk",
        give: "A scene that starts well and then won't end", vary: "Where it STOPS: cut from the end only",
        setup: "This scene goes on too long after its turn. Cut from the END only. Decide where the last line is. If you want to, write one new last line of ten words or fewer.\n\n\"It's not for sale,\" said the woman, with her hand flat on the lid of the piano.\n\n\"It's got a price on it,\" said Emi.\n\n\"That's an old label.\"\n\nEmi took out the envelope: a year of Saturdays, in small notes. She put it down on the lid, next to the hand. \"Could I play it, then? Once?\"\n\nThe woman moved her hand.\n\nEmi played the only piece she knew all the way through. When she looked up, the woman was peeling off the label with her thumbnail.\n\n\"Thursdays,\" the woman said. \"After four. Bring your own music.\"\n\nEmi was very happy. She said thank you three times, and the woman said that she was welcome. They talked about how the piano had belonged to the woman's son, and how nobody had played it for years. Emi realised that some things matter more than money. She put the envelope back in her bag, said goodbye and walked to the bus stop. On the bus she looked out of the window and thought about Thursday. When she got home she told her mother all about it.\n" },
      { id: "c", t: "Both doors", min: 14, tool: "desk",
        give: "Two scenes, fully planned: who, where, the want, the obstacle and the turn", vary: "The DOORS: only the first two sentences and the last two of each",
        setup: "Two scenes are planned for you. Don't write the middle. For each one write only the FIRST two sentences and the LAST two.\n\n1. WHO and WHERE: Jun, seventeen, and the driver of the last bus, at the stop.\nWANT: Jun wants to ride home without a ticket. He has lost his wallet.\nIN THE WAY: the driver has heard that story once already tonight.\nTURN: the driver lets him on, if he will sit at the front and keep him awake.\n\nFIRST: \n\nLAST: \n\n2. WHO and WHERE: Rin and her grandmother, in the kitchen.\nWANT: Rin wants the recipe for the New Year soup written down.\nIN THE WAY: her grandmother says that it can't be written down.\nTURN: Rin sees that her grandmother can't make out the lines on the paper any more.\n\nFIRST: \n\nLAST: \n" }
    ],
    check: { skill: "The scene starts late and stops early", rows: ["Is somebody already after something in the first few lines?", "Does it stop within a line or two of the turn?"],
      good: "It will feel rude to cut so much, and you may come in a little too late or hang on for one line too many. Pass if the want is under way in the first few lines and the scene stops soon after its turn. Ignore the structure around it and whether every sentence is graceful: those are Writing 7 and 8.",
      ignore: IGNORE } });

  /* ================= W5.3 · 300 words with a turn ================= */
  C["creatives:W5.3"] = {
    pages: [
      { t: "What fits in 300 words", blocks: [
        { p: "300 words is about a page. It's enough for a whole scene, if you keep it small." },
        { list: ["One place.", "One stretch of time, with no jumps.", "Two people.", "One want.", "One turn."] },
        { h: "A rough budget" },
        { list: ["The opening, about 70 words: who, where, the want.", "The push, about 120 words: two tries, and what blocks them.", "The turn, about 80 words.", "After it, about 30 words: one action, and out."] },
        { callout: { t: "This lesson's skill", body: "A whole short scene that turns, from its late door to its early one." } },
        { p: "The budget is a guide, not a rule. What matters is the shape: the push gets the most words, and very few come after the turn." }
      ] },
      { t: "The push: two different tries", blocks: [
        { p: "The middle is where short scenes go flat. The usual reason is one try, repeated." },
        { pair: { before: "\"Please let me.\" \"No.\" \"Please!\" \"I said no.\"", after: "\"One minute. I only want the tune.\" \"They've cut the power.\" \"There's a light on in your hut.\"", why: "Asking again isn't a second try. In the second version every line changes what the other person can say next." } },
        { steps: ["The obvious try: ask, or argue. It is blocked, and the other person has a REASON.", "The second try: a different way in, because the first one is used up.", "Make the second try COST something: a promise, a secret, some pride. It is blocked again, or it brings on the turn."] },
        { callout: { t: "Give the obstacle a reason", body: "If the other person is only being difficult, the scene is a wall. If they have a reason, it's a scene." } }
      ] },
      { t: "A whole scene to read", blocks: [
        { ex: { label: "The plan", text: "WANT: Ayame wants to record the rooftop carousel's tune before it is scrapped.\nIN THE WAY: the caretaker has been told not to switch it on.\nTURN: the music has been broken for years. The tune she remembers was him, whistling.\nAFTER: she points the recorder at him.", note: "Four lines, written before the scene." } },
        { ex: { label: "The scene", text: "\"It's scrap in the morning,\" said the caretaker. \"I'm not to switch it on.\"\n\nAyame held up the recorder so that he could see how small it was. \"One minute. I only want the tune.\"\n\nBehind him the carousel stood under its cover at the edge of the department store roof. One painted hoof stuck out at the bottom. The wind kept lifting the cover and putting it down again.\n\n\"They've cut the power,\" he said.\n\n\"There's a light on in your hut.\"\n\nHe looked at the hut as if it had let him down. \"That's for the kettle. What do you want it for, anyway?\"\n\n\"My mum brought me up here every Sunday when I was small. I can remember all of the tune except how it ends.\" She hadn't meant to tell anyone that. She hummed what she had: up, up, down, a turn, and then nothing. \"See? It stops there. It's been stopping there for years.\"\n\nThe caretaker rubbed the back of his neck. Then he took a ring of keys off his belt, went into the hut and pulled something heavy.\n\nUnder the cover the horses began to go round. Ayame held out the recorder and waited. The motor hummed. Something knocked, once each time round. That was all.\n\n\"Where's the music?\" she said.\n\n\"Broke. Before you were born, I should think.\" He was watching the horses, not her. \"It was always going to be mended. But people brought their children up, and it was so quiet.\"\n\n\"I remember it, though.\"\n\n\"Yes,\" said the caretaker. His ears had gone red. \"Well. I used to whistle.\"\n\nThe horses went round. Ayame turned the recorder away from the carousel and held it up to him.\n\n\"From the beginning,\" she said.", note: "Read it once as a reader. The next page takes it apart." } }
      ] },
      { t: "Taking it apart", blocks: [
        { list: ["The opening, 70 words. We come in on a \"no\". The want is in the second paragraph. One exact detail (the hoof) stands for the whole carousel.", "The push, 115 words. He has a reason: no power. Try one: she points out the light in his hut, and he gives way far enough to ask why. Try two, a different way in: she stops arguing and tells him the truth. That one costs her something, and it moves him.", "The turn, 84 words. It starts well: he switches it on. Then there is no music, and we find out why.", "After it, 23 words. One action and one line of speech. No thank-you, no walk home."] },
        { p: "That is 292 words in all, and the shares are close to the budget." },
        { h: "Compare the two ends" },
        { p: "At the start she wants a machine's tune. At the end she wants his. Nobody has to say so, because the recorder moves." },
        { callout: { t: "What to copy", body: "Copy the shape, not the style: a want, two different tries, a turn you can point to, and out." } }
      ] },
      { t: "Check your own", blocks: [
        { steps: ["Read ONLY your first line and your last line. What is different between them?", "Underline the turn. If you can't find it, write it as one plain sentence, then put that sentence in.", "Count the tries. If the second repeats the first, make it cost something.", "Cut anything above the late door and anything below the early one."] },
        { p: "Too long? Take one exchange out of the push. Leave the turn alone." },
        { p: "Too short? You have probably rushed the push. Give the obstacle its reason." },
        { callout: { t: "Leave it for a day", body: "If you can, check it tomorrow. You will see what is on the page instead of what you meant to write." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"The whole scene\": two brothers, one telescope. It passes this unit's check." },
        { beginner: { text: "\"You're not taking the telescope,\" Ryo said.\nShun was putting it in a box. \"Yes I am.\"\n\"It's both of ours. Dad gave it to both of us.\"\n\"I'm the oldest,\" said Shun. He put some jumpers on top of it.\nThe room looked really empty. There were marks on the wall where his posters used to be. Ryo sat on the bed. He was annoyed.\n\"You won't even use it. There's too many lights in the city.\"\n\"I might.\"\n\"I'll give you my bike.\"\nShun stopped. \"You love that bike.\"\n\"I know. So give me the telescope.\"\n\"I can't,\" said Shun.\n\"Why not?\"\nShun didn't answer so Ryo pulled the box over and took the jumpers out. The telescope was in two pieces. The glass at the end was cracked.\n\"I dropped it in March,\" Shun said. \"I was going to get it fixed and send it back and you would never know.\"\nRyo thought about all the times he had asked to use it and Shun had said it was too cloudy. It wasn't cloudy. He realised his brother had been lying but in a nice way.\nHe put the jumpers back and closed the box. \"Send it back when it's done,\" he said.", note: "It's short (206 words), \"He was annoyed\" names the feeling, and \"lying but in a nice way\" explains what we had already seen. But there is one want, he tries different ways in (one would cost him his bike), and you can point to the turn (the telescope in two pieces): a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One place, one stretch of time, two people, one want, one turn.", "Plan in four lines first.", "About 70 opening, 120 push, 80 turn, 30 after.", "Two DIFFERENT tries. The second one costs something.", "The obstacle has a reason.", "First line and last line: what is different?", "Too long: cut from the push, never the turn."] }
      ] }
    ],
    flashcards: [
      ["What should a 300-word scene have only one of?", "One place, one stretch of time, one want and one turn."],
      ["Which part of a short scene should get the most words?", "The push: the tries and what blocks them. Very few words come after the turn."],
      ["In a scene, why doesn't asking \"Please?\" again count as a second try?", "It changes nothing. A second try takes a new way in, and it costs the person something."],
      ["Why should the person in the way have a reason?", "Without one they are only a wall. With one, both sides want something, and the scene has two people in it."],
      ["What does reading only the first and last lines of your scene tell you?", "Whether something has changed. If nothing is different, the scene hasn't turned."],
      ["Your short scene is 80 words over. What do you cut first?", "One exchange from the push, plus anything before the late door or after the early one. Leave the turn alone."],
      ["You can't find the turn in your draft. What should you do?", "Write the change as one plain sentence, then put that sentence into the scene."]
    ]
  };
  CR.lesson({ id: "W5.3", unit: "W5", title: "300 words with a turn", min: 35, skill: "a whole short scene that turns",
    studies: [
      { id: "a", t: "Write the push", min: 12, tool: "desk",
        give: "A scene's opening, its turn and its ending, all written", vary: "The PUSH: about 120 words, two different tries, both blocked with a reason",
        setup: "The opening and the end of this scene are written. Write the middle: about 120 words in which Natsuki tries TWICE to get the mask, in two different ways, and the boy has a reason to say no each time. Don't give the ending away.\n\nWhat you know: Natsuki is sixteen, and she had a mask just like this one when she was small. She is back in the town for one night.\n\nNatsuki found it on a hook at the back of the stall, behind the dragons: a fox mask with one ear chipped.\n\n\"That one's not for sale,\" said the boy at the table.\n\n[write the push here]\n\nThe boy took the mask down and turned it over. Inside, in a small child's pencil, was a name. It was hers.\n\n\"You lent it to me,\" he said. \"Ten years ago. I bring it every summer, in case.\"\n\nNatsuki sat down on the crate next to his.\n" },
      { id: "b", t: "The whole scene", min: 20, tool: "desk", target: 300,
        give: "The full plan: who, where, the want, the obstacle, the turn and what comes after", vary: "The TELLING: about 300 words, from the late door to the early one",
        setup: "Write this scene in about 300 words. The plan is done for you.\n\nWHO and WHERE: Ryo and his older brother Shun, in the bedroom they share. Shun moves out in the morning, and he is packing.\nWANT: Ryo wants Shun to leave the telescope behind.\nIN THE WAY: Shun says he is taking it, and won't say why.\nTURN: Ryo finds out that the telescope is broken. Shun was taking it away to have it mended before Ryo noticed.\nAFTER: one action from Ryo. Don't explain it.\n\nWhen you finish, delete this plan, so that the counter shows your scene's own words.\n\nYour scene:\n\n" }
    ],
    check: { skill: "One want, two tries and a turn", rows: ["Does someone try at least twice, in two different ways?", "Can you point to the line where the scene turns?"],
      good: "It may run short or long, be nearly all talk, and explain itself once or twice. That is fine. Pass if someone wants one thing, tries for it twice, and you can point to the line where it turns. Ignore how deep the people are and the structure of any bigger story: those are the next two units.",
      ignore: IGNORE } });

  CR.unit("W5", { project: { t: "A scene of your own", after: "W5.3",
    brief: "One place, two people, one want and one turn, in about 400 words. The place can be the room from your Writing 4 project.",
    milestones: ["The plan in four lines: want, in the way, turn, after", "The first half, about 250 words: the late door and two different tries", "The second half, about 150 words: the turn, and out", "A pass on both doors, with one exact detail or one sound added, saved as a second version"] } });

  CR.spine();
})();

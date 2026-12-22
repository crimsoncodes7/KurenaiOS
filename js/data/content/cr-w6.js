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
        { p: "In Writing 3 a want lasted for one conversation, and in Writing 5 for one scene. Here it can last for a whole story." },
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
        { ex: { label: "Nao, worked through", text: "Want: to deliver every order by herself, right through festival week.\n\nWhy that? The last time a rider left, her father shut the shop for a month. She is afraid that if she looks tired, he will shut it for good.\n\nNeed: to say out loud that it is too much, and let someone carry half.", note: "The need is not a nicer want. It is the very thing the want was built to avoid." } }
      ] },
      { t: "Make them pull", blocks: [
        { p: "A want and a need can sit side by side and do nothing. They have to pull." },
        { ex: { label: "No pull", text: "Nao wants to win a cycle race. She needs to believe she is fast.", note: "Winning would give her both at once. There is nothing to choose." } },
        { ex: { label: "Pull", text: "Nao wants to manage every order alone. She needs to ask for help.", note: "Every bowl she delivers alone \"proves\" that she never has to ask. The want feeds itself and starves the need." } },
        { callout: { t: "The test", body: "Finish this line: \"The closer they get to the want, the less they…\" If the need fits in the gap, the two pull." } }
      ] },
      { t: "The moment they can't have both", blocks: [
        { p: "The reader can't see the pull until one moment offers both things at once." },
        { ex: { label: "Read this as a writer", text: "The bag on her left shoulder held four bowls. The one on her right held six. It was 6:20, and the hill was wet.\n\n\"I'm going that way,\" Itsuki said. He had his bike. He had both hands free. \"Give me one.\"\n\nNao's shoulder was shaking. She moved the strap so that he wouldn't see it.\n\n\"It's fine,\" she said. \"They're light.\"", note: "The want: to do it alone. The need: to say it is too much. The offer makes her pick, and nobody explains it." } },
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
        setup: "The wants below are fixed. For each person write two lines.\nNEED: one sentence. What would they have to accept, say or let go of?\nPULL: finish the line \"The closer they get to the want, the less they...\"\n\n1. Haru, 16, a goalkeeper.\nWant: to finish the season without letting in a single goal.\nBehind it: last year his one mistake lost the final. Nobody in the team has mentioned it to him since.\nNEED:\nPULL:\n\n2. Mrs Ogawa, 71, who repairs clocks.\nWant: to mend the old station clock by herself before it is replaced in March.\nBehind it: her husband built it. She has not opened his workshop since he died.\nNEED:\nPULL:\n\n3. Yuzu, 14, new at the school.\nWant: to have every person in her class say yes to her birthday party on the 30th.\nBehind it: at her old school she agreed with whatever her friends said. When she moved away, nobody wrote.\nNEED:\nPULL:\n" },
      { id: "b", t: "Make them pull", min: 10, tool: "desk",
        give: "Three people whose want and need go happily together", vary: "The WANT only: change it, so that chasing it makes the need harder",
        setup: "In each pair below, getting the want would also give the person what they need. Nothing pulls.\nKeep the NEED. Change only the WANT. Give it an object and a date or a limit.\n\n1. Riku, 17.\nNeed: to admit that he misses his father, who works abroad.\nWant now: to talk to his father more.\nNEW WANT:\nWhy it pulls now:\n\n2. Aki, 19.\nNeed: to stop answering for her little brother, and let him speak for himself.\nWant now: to hear what her brother thinks.\nNEW WANT:\nWhy it pulls now:\n\n3. Mr Hoshino, a teacher in his last year.\nNeed: to believe that the school will manage without him.\nWant now: to hand everything over and rest.\nNEW WANT:\nWhy it pulls now:\n" },
      { id: "c", t: "The moment she can't have both", min: 15, tool: "desk",
        give: "The person, her want, her need, the place and who walks in", vary: "The MOMENT only: about 120 words in which she has to pick",
        setup: "Write one moment, about 120 words, in which Sena can't have both.\n\nWho: Sena, 17. She draws a comic that nobody has ever seen.\nWant: to send her first chapter to a contest, perfect, before anyone has seen a single page. It closes at midnight tonight.\nNeed: to let someone see her work before it is perfect.\nWhere: the art room, 8:40 p.m. The last page is wrong, and she can't tell why.\nWho else: Kaito from the art club. He is good at this. He has come back for his coat.\n\nStart with Kaito at the door. Stop as soon as she has picked. Don't write down what she needs. When you finish, delete everything above your own text, so that the counter shows only your words.\n\n---\n\n" }
    ],
    check: { skill: "The want and the need pull against each other", rows: ["Could the want be won or lost by a certain day?", "Does chasing the want make the need harder to reach?"],
      good: "Your needs may sound like lines from a poster (\"to believe in herself\"), and that is common at first. Pass if the want could be won or lost by a certain day, and chasing it makes the need harder to reach. Ignore whether the moment is moving, or beautifully described.",
      ignore: IGNORE } });

  /* ================= W6.2 · A flaw shown by a choice ================= */
  C["creatives:W6.2"] = {
    pages: [
      { t: "What a flaw is", blocks: [
        { p: "A useful way to think of a flaw: a habit that once helped someone, and now costs them." },
        { list: ["Not a quirk. \"Clumsy\" and \"always hungry\" cost nothing.", "Not a label. \"Proud\" is a word. It doesn't happen.", "A flaw is how they handle trouble, even when it makes more trouble."] },
        { callout: { t: "This lesson's skill", body: "Show the flaw by what the character DOES when they could have done something else." } },
        { p: "The flaw is often what keeps the need out of reach. Nao needs to ask for help. Her flaw is that she hides every problem." }
      ] },
      { t: "A strength, gone too far", blocks: [
        { p: "The easiest way to find a flaw is to start from something good." },
        { list: ["Reliable → never tells you when something is wrong.", "Careful → never begins.", "Honest → says the true thing at the worst time.", "Kind → promises everyone, then lets someone down."] },
        { steps: ["Name one thing they are good at.", "Ask: when would that hurt them?", "That moment is where the flaw will show."] },
        { callout: { t: "Why this works", body: "We can still like a person whose flaw is a strength pushed too far. We can see how they got there." } }
      ] },
      { t: "Two doors", blocks: [
        { p: "A flaw needs a choice, and a choice needs two doors that both open." },
        { steps: ["PRESSURE: something has to be decided now.", "TWO DOORS: both are possible. One is harder for this person.", "THE PICK: they take the door the flaw likes.", "THE COST: it hurts soon, so that we connect it with the pick."] },
        { pair: { before: "Nao never told anyone when something was wrong, and it caused problems.", after: "\"One bag or two?\" her father called. One bag meant telling him about her shoulder. \"Two,\" said Nao. Halfway up the hill, the strap slipped.", why: "Pressure, two doors, a pick, a cost. Nobody has to say that she hides things." } },
        { callout: { t: "If one door is locked", body: "\"She had no choice\" tells us very little about her. Make sure that a different person could have picked the other door." } }
      ] },
      { t: "Show it, then stop", blocks: [
        { p: "The most common slip is to write the choice well, and then explain it." },
        { pair: { before: "She read the complaint twice, folded it small, and put it in her pocket. \"Anything?\" her father said. \"Just the menu,\" said Nao, because she could never admit it when something had gone wrong.", after: "She read the complaint twice, folded it small, and put it in her pocket. \"Anything?\" her father said. \"Just the menu,\" said Nao.", why: "The lie does the work. \"Because she could never\" is the writer reading over our shoulder." } },
        { steps: ["Write it with the explanation, if that helps you.", "Cut any \"because she was…\" or \"he had always been…\" that explains the choice.", "Cut the flaw's name.", "Read it again. Is the flaw still there? Then you are done."] }
      ] },
      { t: "Same moment, different flaw", blocks: [
        { p: "Give three people the same trouble, and the flaw picks the door." },
        { ex: { label: "The trouble: a customer rings to say the soup was cold", text: "Nao hides problems.\n\"Thank you for telling us,\" she said, and told nobody.\n\nItsuki has to be liked.\n\"My fault,\" he said, though it wasn't his delivery.\n\nKei has to be right.\n\"Cold? And what time did you open the door?\"", note: "One event, three people. The first line of each is a label for you. The second line is the story, and it doesn't need the label." } },
        { callout: { t: "The swap test", body: "Put a different character into your scene. If nothing changes, the choice isn't showing THIS one yet." } },
        { callout: { t: "Read as a writer", body: "Pick a character you love from a book, an anime or a VN. Name one choice that made things worse. What strength was it, pushed too far?" } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study b, \"The last question\", often looks like. It passes this unit's check." },
        { beginner: { text: "\"Ten seconds,\" said the question-master.\nHina leaned over and whispered, \"It's 1868.\" Ren thought it was 1867. He wasn't completely sure. Everyone was looking at him.\n\"Are you sure?\" he said.\n\"Pretty sure.\"\nFive seconds. He pressed the button. \"1867,\" he said loudly.\nThe question-master shook his head. \"It was 1868.\"\nHina didn't say anything. She just put her pen down. Ren felt really bad about it.", note: "The last line tells us a feeling that the pen had already shown, so it can go. But both doors were open, he took the one his flaw likes, nobody names the flaw, and the pen going down is a real cost: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["A flaw = a habit that once helped and now costs.", "Start from a strength, and push it too far.", "Pressure, two doors, the pick, the cost.", "Both doors must open.", "In this unit, don't name the flaw. Cut \"because she was…\"", "Swap test: would someone else have picked differently?"] }
      ] }
    ],
    flashcards: [
      ["What makes a flaw different from a quirk?", "A flaw costs the character something when trouble comes. A quirk, like being always hungry, costs nothing."],
      ["What is an easy way to find a believable flaw?", "Take a strength and push it too far: careful becomes never beginning; kind becomes promising everyone."],
      ["What does a choice need before it can show a flaw?", "Two doors that both open: the character could really have done the other thing."],
      ["What are the four steps of a choice that shows a flaw?", "Pressure, two doors, the pick the flaw likes, and a cost we see soon."],
      ["Why should the cost of a flawed choice arrive soon?", "So that the reader connects the two. A cost that comes much later can look like plain bad luck."],
      ["What is the swap test for a character's choice?", "Put another character in the scene. If they'd do exactly the same, the choice isn't showing this one."],
      ["Why does \"she had no choice\" tell us little about her?", "Anyone would do the same. Only a choice between real options shows what kind of person she is."]
    ]
  };
  CR.lesson({ id: "W6.2", unit: "W6", title: "A flaw shown by a choice", min: 40, skill: "a flaw shown by what someone chooses to do",
    studies: [
      { id: "a", t: "From label to choice", min: 10, tool: "desk",
        give: "Four people, a label for each one, and the trouble they are in", vary: "What they DO: one or two sentences each, with the label gone",
        setup: "Each line has a person, a label and some trouble. Turn the label into something the person DOES, when they could have done something else. One or two sentences each. Don't use the label, or a word that means the same.\n\n1. Haruka is STUBBORN.\nThe trouble: the map says left. She has already said right.\n\n2. Sora is a PEOPLE-PLEASER.\nThe trouble: two friends ask him for the same evening.\n\n3. Mr Kuno is VAIN.\nThe trouble: he is asked to read the small print aloud, and he can't see it.\n\n4. Mio is SUSPICIOUS.\nThe trouble: someone has left a present on her desk, with no name.\n" },
      { id: "b", t: "The last question", min: 15, tool: "desk",
        give: "The person, his strength, his flaw, the place and both doors", vary: "The CHOICE only: about 150 words, from the pressure to the cost",
        setup: "Write one choice, about 150 words.\n\nWho: Ren, 17, captain of the quiz team.\nStrength: he is quick, and he is usually right.\nFlaw: he can't let anyone else be the one who knows. (Don't write this in the scene.)\nWhere: the regional final. The last question. The team may give one answer.\nPressure: ten seconds.\nDoor one: Hina, the new member, whispers an answer. Ren could say hers.\nDoor two: Ren has a different answer. He isn't sure of it. He could say his.\n\nStart with \"Ten seconds.\" Stop as soon as the cost lands. You choose the question. When you finish, delete everything above your own text, so that the counter shows only your words.\n\n---\n\n" },
      { id: "c", t: "Same moment, another flaw", min: 12, tool: "desk",
        give: "A short scene that shows one flaw", vary: "The FLAW only: same place, same trouble, same opening, a different person",
        setup: "Read this scene. Aoi's flaw is that she can't decide until she is certain.\n\nThe 11:40 bus did not come.\n\"Driver's ill,\" said the man in the ticket office. \"Next one's at six.\"\nTwenty-two first-years looked at Aoi.\nAoi looked at the timetable. She looked at it for a long time. \"Let me just check one more thing,\" she said, and she went on checking until the café had shut.\n\nNow write it again with DAICHI in charge instead. His flaw: he has to look as if everything is under control. Keep the first three lines, with his name in place of hers. Write about 80 words after them. Don't name the flaw.\n\n---\n\nThe 11:40 bus did not come.\n\"Driver's ill,\" said the man in the ticket office. \"Next one's at six.\"\nTwenty-two first-years looked at Daichi.\n" }
    ],
    check: { skill: "The flaw shows in what the character chooses to do", rows: ["Does the character do one thing when they could have done another?", "Is the flaw shown without being named or explained?"],
      good: "The choice may feel too obvious to you, and the cost may arrive very fast. Both are normal. Pass if the character does one thing while another was open to them, and a reader could name the flaw although you never did. Ignore how likeable they are, and how things turn out for them.",
      ignore: IGNORE } });

  /* ================= W6.3 · Two people, two wants ================= */
  C["creatives:W6.3"] = {
    pages: [
      { t: "Different isn't enough", blocks: [
        { p: "Two people can want different things and get on perfectly well. A story starts when both can't happen." },
        { list: ["DIFFERENT: she wants tea, he wants a nap.", "OPPOSED: she wants the shop open until nine. He wants it shut by six."] },
        { callout: { t: "This lesson's skill", body: "Two wants that can't both come true, and a good reason behind each one." } },
        { p: "This is where characters show each other. We learn a lot about Nao when someone she likes is standing in her way." }
      ] },
      { t: "Find the one thing", blocks: [
        { p: "Opposed wants usually meet in ONE thing that only one of them can have their way with." },
        { list: ["One object: a key, a ticket, a photograph.", "One decision: sell or keep, tell or stay quiet.", "One time and place: the hall, Friday, seven o'clock.", "One person: who gets to look after her?"] },
        { pair: { before: "Nao wants to keep the shop going. Itsuki wants to be a photographer.", after: "Nao wants the shop's front window for the festival menu. Itsuki has been promised the same window, in the same week, for his photographs.", why: "The same two people with the same two dreams. Now there is one window." } },
        { callout: { t: "Try it on a pair you know", body: "Say it as one line: \"If ___ gets ___, then ___ can't ___.\" If you can't finish the line, the wants are only different." } }
      ] },
      { t: "Both of them are right", blocks: [
        { p: "In Writing 5 the person in the way had a reason. Now go further: both reasons should be so good that the reader is torn." },
        { p: "Someone who is simply wrong is easy to beat, and easy to forget. Give each one a reason they could defend out loud." },
        { ex: { label: "Nao's side", text: "\"Eighty people will walk past that window. If they don't see a menu, they'll walk on to the next shop.\"", note: "Read only this, and you are with Nao." } },
        { ex: { label: "Itsuki's side", text: "\"Your dad promised me in April. I've told my grandmother. She's already on the train.\"", note: "Read only this, and you are with Itsuki." } },
        { steps: ["Write A's reason in one sentence. Begin with \"I have to, because\".", "Do the same for B.", "Read both aloud, as if you meant them.", "If one sounds silly, that person needs a better reason, not a louder voice."] }
      ] },
      { t: "Give them both moves", blocks: [
        { p: "If only one of them acts, the other one is furniture." },
        { ex: { label: "Count the moves", text: "The menu was already in the window when Itsuki got there.\n\n\"It's just for this week,\" said Nao.\n\nHe put his box of frames on the counter, slowly, so that she could hear they were glass. \"My grandmother gets in at five.\"\n\n\"There's a wall by the stairs.\"\n\n\"It would be a good wall for a menu.\"\n\nNao looked at the box. Then she took out her tape and stuck down the last loose corner.", note: "Five moves. She takes the window. He brings his grandmother into it. She offers a wall. He offers it back. She answers with tape, not words." } },
        { list: ["Each one TRIES something.", "Each try changes what the other one does next.", "When asking fails, they try a new way: they bargain, joke, blame, or go quiet."] }
      ] },
      { t: "What gives?", blocks: [
        { p: "Two opposed wants can't both win. Something has to give." },
        { list: ["One wins, and it costs them something between the two of them.", "One gives way, because they finally see what it means to the other.", "Both lose, because they fought too long.", "They find a third way. It feels earned only if it costs both of them something."] },
        { callout: { t: "You don't have to settle it yet", body: "At this unit, your scene may stop while both of them still want it. Getting a whole story to its end is Writing 7." } },
        { callout: { t: "Read as a writer", body: "Find two characters you like who want opposite things. Say each one's reason in a sentence. Which one do you agree with when the book is closed?" } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"One tree, two gardens\", often looks like. It passes this unit's check." },
        { beginner: { text: "There was a red ribbon round the tree.\n\"He's coming at eight,\" said Emi.\n\"I know.\" Chiyo pulled at the knot. \"Tell him you've changed your mind.\"\n\"I can't. Grandad has fallen over on that path twice.\"\n\"Then I'll fix the path. I'll do it tonight.\"\n\"It's the roots. They come back.\" Emi felt bad for her but she was worried about Grandad too. She picked up a persimmon off the ground. \"You could grow a new one from this.\"\n\"Mum didn't plant a new one.\"\nEmi didn't know what to say. Chiyo got the ribbon off and put it in her pocket.\n\"He knows which tree it is,\" said Emi.", note: "The garden is thin, one line explains what Emi feels, and it just stops. But the tree can't both stay and go, each has a reason we can feel, and each one tries more than once: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Different is not opposed. Opposed means both can't happen.", "Find the one thing: an object, a decision, a time, a person.", "\"If A gets this, then B can't have that.\"", "Each has a reason they could defend out loud.", "Both make moves, and each move changes the next.", "Something gives, and it costs."] }
      ] }
    ],
    flashcards: [
      ["What is the difference between two different wants and two opposed wants?", "Different wants can both come true. Opposed wants can't: if one person gets theirs, the other loses theirs."],
      ["What can you add to turn two different wants into opposed ones?", "One thing they both depend on: one object, one decision, one time and place, or one person."],
      ["What one line tests whether two wants really clash?", "\"If A gets this, then B can't have that.\" If you can't finish the line, the wants are only different."],
      ["How can you check that a character's reason is strong enough?", "Say it out loud as if you meant it, starting \"I have to, because\". If it sounds silly, find a better one."],
      ["What goes wrong if only one character acts in a conflict?", "The other becomes furniture. Both should try things, and each try should change what the other does next."],
      ["When does a third way out feel earned?", "When it costs both of them something. A free solution makes the fight feel pointless."],
      ["Besides finding a third way, how can a clash between two wants end?", "One wins and it costs them, one gives way because they see what it means to the other, or both lose."]
    ]
  };
  CR.lesson({ id: "W6.3", unit: "W6", title: "Two people, two wants", min: 45, skill: "two people whose wants can't both come true",
    studies: [
      { id: "a", t: "Make them clash", min: 10, tool: "desk",
        give: "Three pairs of people, each with a want and a reason", vary: "ONE want in each pair: change it so that both can't come true",
        setup: "In each pair, both people can have what they want. Change ONE of the two wants so that they can't. Keep the people, the place and both reasons. Then finish the \"If\" line.\n\n1. A shared bedroom, 11 p.m.\nMika wants to finish her book, because it is due back at the library tomorrow.\nHer sister Rio wants to find her running shoes, because she has a race in the morning.\nChanged want:\nIf ___ gets ___, then ___ can't ___.\n\n2. The school garden.\nTaku wants to grow tomatoes, because his grandfather taught him how.\nMrs Imai wants to win a prize, because the school may close the garden.\nChanged want:\nIf ___ gets ___, then ___ can't ___.\n\n3. A small railway station.\nThe stationmaster wants to retire in spring, because his knees hurt on the steps.\nKana wants to photograph every train, because the line is about to close.\nChanged want:\nIf ___ gets ___, then ___ can't ___.\n" },
      { id: "b", t: "The other one's side", min: 12, tool: "desk",
        give: "One evening, told by the person who was hurt", vary: "WHOSE SIDE we are on: the same evening from the other person, with a reason we can respect",
        setup: "Here is an evening, told by Mio.\n\nShun sold Grandpa's boat on a Tuesday, while I was at school. He didn't ask me. He didn't leave a note. There was just a patch of empty water where it used to be. When I got home he was at the kitchen table, counting the money for the second time, as if it might change.\n\"It was only a boat,\" he said.\nHe wouldn't look at me.\n\nNow tell the same evening as SHUN, in first person, in about 120 words. Keep every event and the words he says. Give him a reason that he could defend out loud. You may use one or two of these: the hole in the roof, the letter from the hospital, what Grandpa asked him. When you finish, delete everything above your own text, so that the counter shows only your words.\n\n---\n\n" },
      { id: "c", t: "One tree, two gardens", min: 18, tool: "desk",
        give: "Two friends, one tree, both reasons and the place", vary: "The MOVES only: about 200 words in which each of them tries at least twice",
        setup: "Write one scene, about 200 words.\n\nWho: Chiyo and Emi, both 17, best friends who live next door to each other.\nWhere: under an old persimmon tree between their two gardens. A man is coming to cut it down at eight tomorrow morning.\nThe one thing: the tree.\nChiyo wants the tree to stay, because her mother planted it, and nothing else in the garden was hers.\nEmi wants the tree gone, because its roots have broken the path, and her grandfather has fallen there twice.\n\nEach of them tries at least two different ways. Neither of them is silly or cruel. Start with the red ribbon that the man has tied round the trunk. You may stop before it is settled. When you finish, delete everything above your own text, so that the counter shows only your words.\n\n---\n\n" }
    ],
    check: { skill: "Two wants that can't both come true, with a reason behind each", rows: ["If one person gets what they want, does the other lose what they want?", "Does each person have a reason you could say out loud and mean?"],
      good: "One side will come out stronger, because you will have a favourite. That's normal. Pass if both wants can't come true, and each person has a reason you could say out loud and mean. Ignore who wins, and whether the scene ends well.",
      ignore: IGNORE } });

  CR.unit("W6", { project: { t: "Someone worth following", after: "W6.3",
    brief: "One character of your own, met three times: on paper, making a choice, and facing someone who wants the opposite. It needs no plot, because each piece stands alone. Then take the best one further.",
    milestones: ["Their want, need and flaw, one line each, and how they pull", "A choice that shows the flaw, about 200 words", "A meeting with someone who wants the opposite, about 250 words", "The best piece again, with every line that explains them cut"] } });

  CR.spine();
})();

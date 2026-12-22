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
        { p: "Structure isn't a form to fill in. In this lesson it is the way pressure on a character grows until they have to choose. The next lesson shows another way." },
        { list: ["ACT 1, about the first quarter: normal life breaks, and the way back is locked.", "ACT 2, about half: they try, and every try costs more.", "ACT 3, the last quarter: one last choice, and what comes of it."] },
        { callout: { t: "This lesson's skill", body: "Make each event happen BECAUSE of the last one, and make each one cost more." } },
        { callout: { t: "A guide, not a ruler", body: "Film-writing books made the three acts famous, and novels, manga and games borrow them. \"A quarter, a half, a quarter\" is a rough feel. A short story may begin with the door already locked." } }
      ] },
      { t: "So and but, not \"and then\"", blocks: [
        { p: "Tell your story to a friend in one breath. Listen to the words that join the events." },
        { ex: { label: "And then", text: "The delivery rider leaves, and then Nao delivers the orders, and then a customer complains, and then it rains, and then the festival opens.", note: "Five things happen. You could shuffle most of them and nobody would notice." } },
        { ex: { label: "So, but", text: "The rider leaves in festival week, SO Nao says she can do every order herself. BUT by morning the festival poster promises eighty bowls, SO she can't turn anyone down. She keeps up, BUT only by hiding a complaint, SO nobody knows how tired she is when the hill gets wet.", note: "Now each event pushes the next one. Take one out and the rest falls down." } },
        { steps: ["List your events, one a line.", "Between each pair, write SO, BUT or AND THEN.", "At each AND THEN, ask what would make the second event the first one's fault. Change that."] }
      ] },
      { t: "The door that locks", blocks: [
        { p: "Act 1 ends when the character can't go back to normal, even if they want to." },
        { pair: { before: "Nao decides to do the deliveries.", after: "Nao tells the festival committee yes. By morning the poster is up outside the station: eighty bowls, hot, by nine.", why: "A decision in her head can be undone in her head. A poster can't." } },
        { list: ["A promise made in public.", "Something broken that can't be mended.", "Something found out that can't be forgotten.", "A clock that has started."] },
        { callout: { t: "The test", body: "Could they go home tonight, say nothing, and find everything the same tomorrow? If so, the door is still open." } }
      ] },
      { t: "Every step costs more", blocks: [
        { p: "The middle sags when every problem is the same size. Give each step a price, and let the prices rise." },
        { ex: { label: "Nao's middle, with its prices", text: "Monday. She takes every order herself, and it works.\nIt costs: sleep.\n\nWednesday. She is tired, SO one bowl arrives cold. The customer complains, and she hides the note.\nIt costs: her father's trust. He doesn't know it yet.\n\nFriday. The customer tells Itsuki, SO he offers to help. BUT Nao swears that nothing went cold, and sends him away.\nIt costs: her friend.\n\nSaturday, 6:52 p.m. She is alone, SO the bags are too heavy, and the bike goes over on the hill.\nIt costs: the bike, with forty bowls still to go.", note: "Sleep, then trust, then a friend, then the thing she was doing it all for." } },
        { callout: { t: "Not louder. Closer.", body: "Rising pressure doesn't need an explosion. It needs to cost something they care about more than the last thing." } }
      ] },
      { t: "The last choice", blocks: [
        { p: "Act 3 is one choice between two doors. The whole story has been making it hard." },
        { ex: { label: "Read this as a writer", text: "Nao stood in the middle of the street with her helmet still on. Sixty people were eating, or waiting to eat, and not one of them was looking at her.\n\nShe could go in and say that the stove had broken. Nobody would ever have to know.\n\n\"Excuse me,\" she said. Nobody turned round. She took a breath that hurt.\n\n\"I can't do this on my own!\"", note: "Her want (do it alone) and her need (say it is too much) meet here. She picks the door she has been walking away from since Monday." } },
        { list: ["The ending is stronger when it comes from what they CHOOSE, not from luck.", "Luck may start the trouble. If luck also ends it, all that pressure usually leaks away for nothing.", "After the choice, show quickly what came of it, and stop."] },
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
      good: "One or two of your events may still be plain bad luck, and that's normal. Pass if most of them are joined by \"so\" or \"but\", and each step costs more or leaves less of a way back. Ignore whether the plot is original, and how nicely each event is written.",
      ignore: IGNORE } });

  /* ================= W7.2 · Kishotenketsu ================= */
  C["creatives:W7.2"] = {
    pages: [
      { t: "A story in four parts", blocks: [
        { p: "In the last lesson the story ran on a struggle: someone wanted something and had to pay for it. There is another shape, and it can turn without one." },
        { list: ["起 KI, introduce: a person, a place, an ordinary thing.", "承 SHŌ, develop: a little more of the same. Nothing has to go wrong.", "転 TEN, turn: something new, from another angle. It seems not to belong.", "結 KETSU, bring together: now we see how it all belongs."] },
        { callout: { t: "This lesson's skill", body: "Turn a story by adding something NEW, then join it to what we already know." } },
        { p: "Put the four together and you have the name: kishōtenketsu (ki-shō-ten-ketsu)." }
      ] },
      { t: "Where it comes from", blocks: [
        { list: ["It began in China, as a way to describe poems of four lines: open, continue, turn, close.", "Japan took it up, first for poetry.", "Today it is taught there for essays and talks too, and many four-panel comics follow it."] },
        { callout: { t: "Don't overclaim it", body: "It isn't \"how Japanese stories work\". Most anime, novels and light novels are full of conflict. And a story in four parts may have a fight in it. It just doesn't NEED one." } },
        { p: "If you read four-panel comics, you have met it already. Often panel three is the odd one, and panel four makes sense of it." }
      ] },
      { t: "One story, four parts", blocks: [
        { ex: { label: "Two chairs", text: "KI. Every morning at seven, the old man on the corner puts two folding chairs outside his door.\n\nSHŌ. He sits in one of them and drinks his tea. At nine he folds them both and goes in. The people on the street have stopped wondering about the other chair.\n\nTEN. Three streets away, a nurse finishes her night shift. Today she takes the long way home.\n\nKETSU. It is ten to nine. The second chair has been in the sun since seven. She sits down in it, and he pours.", note: "Nobody wins and nobody loses. The story still moves, because we understand the chair in a new way." } },
        { steps: ["Read it again and cover the last part.", "Ask: why are we suddenly with a nurse? That small itch is the turn doing its job.", "Uncover the last part. The itch goes."] }
      ] },
      { t: "The turn", blocks: [
        { p: "The turn is often the hardest part, because your hand will want to write a problem." },
        { pair: { before: "One of the chairs breaks, and the old man falls.", after: "Three streets away, a nurse finishes her night shift.", why: "The first is a problem to solve. The second is a new piece that has to fit somewhere." } },
        { list: ["Go to another PLACE: meanwhile, somewhere else.", "Go to another PERSON who touches the same thing.", "Go to another TIME: years before, or the morning after.", "Change the ANGLE: the same thing, seen from very close or very far away."] },
        { callout: { t: "A turn is not a trick", body: "\"It was all a dream\" throws away the first two parts. A good turn makes them mean more." } }
      ] },
      { t: "Bringing it together", blocks: [
        { p: "The last part puts the new thing beside the old ones. It doesn't say what we should learn." },
        { pair: { before: "And so the old man and the nurse both understood that nobody has to be lonely.", after: "She sits down in it, and he pours.", why: "The first tells us the moral. The second lets us find it." } },
        { steps: ["Pick one thing from the first half: the chair.", "Put the person or place from the turn next to it.", "Let one small action join them.", "Stop one sentence sooner than you want to."] }
      ] },
      { t: "Which shape, when?", blocks: [
        { p: "Each shape leaves the reader with a different question." },
        { list: ["Three acts: will they manage it, and what will it cost?", "Four parts: how do these things belong together?"] },
        { ex: { label: "Nao again, with no fight at all", text: "KI. At the top of the hill, Nao always rings her bell twice.\n\nSHŌ. The street knows the sound. The florist takes her buckets in. The barber puts his light on.\n\nTEN. In the hospital above the hill, a boy who can't sleep has a notebook. There is a time on every line.\n\nKETSU. On Thursday it rained, and the bell was eleven minutes late. When it rang at last, a hand came out of a window on the third floor and waved.", note: "The same girl on the same hill as in the last lesson. This time nothing is at stake, and it still turns." } },
        { callout: { t: "Read as a writer", body: "Find a four-panel comic or a quiet chapter you like. Which panel or page is the turn? What new thing does it bring in?" } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"Take out the fight\", often looks like (parts 3 and 4 only). It passes this unit's check." },
        { beginner: { text: "3. There is a man who came to the market every year but this year he is in hospital. His daughter stands between the two stalls and holds up her phone so he can listen.\n4. He can hear the singing and the radio at the same time. He closes his eyes. He starts to hum but he doesn't know which song it is. Then the nurse comes in and says visiting time is over.", note: "The tense slips in part 3, and the story runs on for one sentence after it has ended. But the hospital is a new place and the man is a new person, nobody has to lose, and the two old sounds meet on the phone without a moral: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["起 introduce · 承 develop · 転 turn · 結 bring together.", "The turn brings something new, not something wrong.", "New place, new person, new time, new angle.", "The turn should itch: \"why are you telling me this?\"", "The end joins it to the first half, and explains nothing.", "Conflict is allowed. It just isn't needed."] }
      ] }
    ],
    flashcards: [
      ["What do the four parts of kishōtenketsu do, in order?", "Introduce, develop, turn, bring together (ki, shō, ten, ketsu)."],
      ["Where did the four-part shape come from?", "Classical Chinese poetry: a way to describe how a four-line poem opens, continues, turns and closes. Japan took it up later."],
      ["How is a turn different from a problem?", "A problem asks to be solved. A turn brings in something new that has to be fitted to what we know."],
      ["What are four ways to make a turn?", "Go to another place, another person or another time, or see the same thing from a new angle."],
      ["What does the last part of a four-part story do?", "It joins the new thing to the old ones, often through one small action, without stating a moral."],
      ["Do all Japanese stories use kishōtenketsu?", "No. Most novels, anime and light novels have plenty of conflict. It's one shape among several."],
      ["Why is \"it was all a dream\" a poor turn?", "It throws the first two parts away. A good turn makes them mean more."]
    ]
  };
  CR.lesson({ id: "W7.2", unit: "W7", title: "Kishōtenketsu: a turn without a fight", min: 40, skill: "a turn that brings in something new, then joins up",
    studies: [
      { id: "a", t: "The missing turn", min: 10, tool: "desk",
        give: "Two stories with the first, second and last parts written", vary: "The TURN only: two or three sentences each, so that the ending makes sense",
        setup: "Parts 1, 2 and 4 are written. Write only part 3, the turn: two or three sentences. Bring in something new (a person, a place, a time or an angle). It isn't a problem or a fight. When it is right, part 4 will suddenly make sense.\n\nSTORY A\n1. Every evening at closing time, the librarian finds the same book on the wrong shelf.\n2. She puts it back. She used to be annoyed. Now she looks for it before she looks for her keys.\n3.\n\n4. On Friday she takes the book down herself. She puts it on the wrong shelf, a little lower than usual, where a small hand could reach.\n\nSTORY B\n1. The last train stops at Minami at 11:52. Nobody ever gets off.\n2. The guard opens the doors anyway. He counts to twenty, looks at the empty platform, and closes them.\n3.\n\n4. At 11:52 the guard opens the doors and counts to twenty. Then he lifts one hand to the lit window across the road.\n" },
      { id: "b", t: "The missing end", min: 8, tool: "desk",
        give: "Two stories with the first three parts written", vary: "The LAST part only: one to three sentences that join everything and explain nothing",
        setup: "Parts 1, 2 and 3 are written. Write only part 4: one to three sentences. Join the new thing to the old ones with one small action. Don't tell us what it means.\n\nSTORY A\n1. Grandmother can't read the labels any more, so she knows her spices by their smell.\n2. She opens each jar, breathes in, and says the name aloud. She is never wrong.\n3. In a flat in Osaka, her grandson has burned his third dinner this week.\n4.\n\nSTORY B\n1. At the end of August, the school pool is drained.\n2. The caretaker sweeps the floor of the deep end. He finds four hairbands, a coin and half a pair of goggles, and he keeps them in a jar.\n3. In February, a girl stands at the fence in her winter coat. She is moving her arms, slowly, as if through water.\n4.\n" },
      { id: "c", t: "Take out the fight", min: 15, tool: "desk",
        give: "A four-part story that turns on a quarrel", vary: "Parts 3 and 4 only: turn it with something new, so that nobody has to win",
        setup: "This story turns on a quarrel. Keep parts 1 and 2 exactly as they are. Write new parts 3 and 4, about 100 words in all, so that the story turns on something NEW and nobody has to win or lose.\n\n1. Two stalls stand side by side at the summer market. One sells grilled corn. The other sells shaved ice.\n2. The corn seller sings while he works. The ice seller turns her radio up, so that she won't hear him. This has gone on for nine summers.\n\nThe old version, for you to replace:\n3. On the last night, the corn seller moves his sign in front of her stall. She shouts. He shouts back. A crowd gathers to watch.\n4. The organiser makes him move it. The ice seller has won. She sells out by eight.\n\nYour version:\n3.\n\n4.\n" }
    ],
    check: { skill: "The turn brings in something new, and the end joins it up", rows: ["Does part 3 bring in something new, such as a person, a place, a time or an angle?", "Does part 4 join the new thing to the old ones without explaining it?"],
      good: "Your turn may feel random, or much too neat. Both are normal for a first few. Pass if part 3 brings in something new instead of a fight, and part 4 joins it to the first half without telling us the lesson. Ignore how deep it is, and whether every sentence is pretty.",
      ignore: IGNORE } });

  /* ================= W7.3 · The shape of one light-novel volume ================= */
  C["creatives:W7.3"] = {
    pages: [
      { t: "One book, one open door", blocks: [
        { p: "A light novel is usually a slim illustrated paperback, and often one book of a series. So it has two jobs that seem to fight." },
        { list: ["It has to END. The reader closes the book satisfied.", "It has to leave a door OPEN. The reader wants the next one."] },
        { callout: { t: "This lesson's skill", body: "A volume that answers its own question, and leaves exactly one door open." } },
        { p: "A first volume has to work alone. When it comes out, nobody can be sure there will be a second." }
      ] },
      { t: "Two questions", blocks: [
        { p: "Doing both jobs gets easier once you see that they are two different questions." },
        { list: ["The VOLUME QUESTION is raised early and answered in this book.", "The SERIES QUESTION is bigger. It is touched in this book, and left open."] },
        { ex: { label: "Nao, as volume one", text: "Volume question: will Nao get eighty bowls out by nine on festival night?\nAnswer: yes, but not alone.\n\nSeries question: why did her older brother leave the shop, and will he come back?", note: "The first can be answered in one night. The second could last for years." } },
        { steps: ["Ask: what would a reader be ANGRY not to know by the last page? That's the volume question.", "Ask: what would they be HAPPY to wonder about until the next book? That's the series question.", "If one question is in both answers, you have a cliffhanger, not an ending."] }
      ] },
      { t: "What a volume is made of", blocks: [
        { p: "Volumes differ, but if you open a few you will keep meeting the same parts." },
        { list: ["COLOUR PAGES at the front: the cast, and one moment from the story.", "A PROLOGUE: a page or a few, and a promise of what is coming.", "The CHAPTERS: often four to six long ones, sometimes many short ones.", "DRAWINGS inside, at the moments worth a picture.", "An EPILOGUE: the story breathes out, and the door opens.", "An AFTERWORD: the author says hello."] },
        { callout: { t: "Write towards the pictures", body: "Choose three moments you would want drawn: one early, one in the middle, one near the end. If you can't find three, too much of your plan may be people thinking." } },
        { callout: { t: "Read as a writer", body: "Take a light novel or a manga volume you have finished. What did it answer? What did it leave open? One line each." } }
      ] },
      { t: "A chapter is a small promise", blocks: [
        { p: "A chapter often works like a tiny volume: it raises something, changes something, and ends with a small hook. The last one can do without the hook." },
        { ex: { label: "The whole volume in seven lines", text: "PROLOGUE. A wet hill, 6:52 p.m. A bike goes over. We don't know who, or why.\n\n1. The rider leaves, so Nao says yes to eighty bowls. Hook: the poster is already up.\n\n2. She keeps up, but one bowl goes out cold. Hook: the complaint in her pocket.\n\n3. Itsuki has heard about the cold bowl. He offers to help, and she sends him away. Hook: he has seen her shoulder.\n\n4. The hill again. The story catches up with the prologue. Hook: her father is holding the complaint.\n\n5. She asks the whole street for help, and the last bowl goes out at two minutes to nine.\n\nEPILOGUE. The phone rings. One bowl, no onions.", note: "The three acts are still here. Chapter 1 locks the door, 2 to 4 raise the price, 5 is the last choice." } },
        { callout: { t: "The hook is a question, not a cliff", body: "Not every chapter needs someone in danger. \"He has seen her shoulder\" is enough to turn the page." } }
      ] },
      { t: "The last page: close, then open", blocks: [
        { steps: ["CLOSE: show one small thing that is different now.", "BREATHE: let nothing go wrong for a moment.", "OPEN: bring in one new thing, in the last lines.", "STOP. Don't explain why it matters."] },
        { ex: { label: "Read this as a writer", text: "On Monday there were two names on the delivery board: Nao, and under it, in blue chalk, Itsuki. He had drawn a small bike next to his.\n\nNao was wiping the last table when the phone rang. She let it ring twice, because now she could.\n\n\"One bowl,\" said the voice. \"No onions. Extra pepper.\"\n\nAt the sink, her father stopped moving.\n\nNobody had ordered it that way for four years.", note: "The two names close the volume. The order opens the series. Nobody says the word \"brother\"." } },
        { pair: { before: "Volume one ends as the bike goes over on the hill.", after: "Volume one ends with the last bowl delivered, and then the phone rings.", why: "The first stops in the middle, and feels like a trick. The second finishes, and then opens." } },
        { callout: { t: "One door", body: "Three open doors can feel like an unfinished book. One feels like a promise." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"The last page\", often looks like. It passes this unit's check." },
        { beginner: { text: "On Monday Kotone swept up the popcorn. There was a lot of it because sixty people had come. The man from the town hall had taken the red notice off the door.\nShe felt really happy and she knew the cinema was safe now. She sat down in seat 60, which was hers.\nThen she looked up at the shelf where the film tin was. The lock was open. She hadn't opened it. Who had?", note: "\"She felt really happy\" tells us what the missing notice already showed, and \"Who had?\" asks what we are asking anyway. But the volume is closed, and there is one new door: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Volume question: answered in this book.", "Series question: touched, and left open.", "Angry not to know = this volume. Happy to wonder = the series.", "Chapter = raise something, change something, small hook.", "Last page: close, breathe, open, stop.", "One door, not three."] }
      ] }
    ],
    flashcards: [
      ["What is a volume question?", "The question raised early in a book and answered by the end of that same book."],
      ["What is a series question?", "A bigger question that a volume touches and leaves open for later books."],
      ["How can you sort a volume question from a series question?", "If a reader would be angry not to know, answer it now. If they'd be happy to wonder, leave it open."],
      ["Why should a first volume work on its own?", "Nobody can be sure there will be a second one, and the reader deserves an ending."],
      ["What three things does a chapter usually do?", "It raises something, changes something, and ends with a small hook."],
      ["In what order does a good epilogue work?", "Close (show what has changed), breathe, open one door, stop."],
      ["Why is one open door better than three?", "One feels like a promise. Three feel like a book that isn't finished."]
    ]
  };
  CR.lesson({ id: "W7.3", unit: "W7", title: "The shape of one light-novel volume", min: 45, skill: "a volume that ends and leaves one door open",
    studies: [
      { id: "a", t: "Two questions", min: 10, tool: "desk",
        give: "Three ideas for a first volume", vary: "The QUESTIONS only: one that the book answers, and one that it leaves open",
        setup: "For each idea write three lines.\nVOLUME QUESTION: a yes-or-no question that this one book will answer.\nANSWER: how it ends, in one line.\nSERIES QUESTION: one bigger question, left open.\n\n1. Kotone inherits a tiny cinema with sixty seats. The town will pull it down in thirty days, unless she can fill every seat for one night. Her grandfather has left her a locked film tin with her name on it.\nVOLUME QUESTION:\nANSWER:\nSERIES QUESTION:\n\n2. A boy who can't tell a lie joins the drama club. The club must win a prize at the spring festival, or it closes. Somebody in the club knows why he can't lie.\nVOLUME QUESTION:\nANSWER:\nSERIES QUESTION:\n\n3. Two rival repair shops share one wall. A customer who won't give his name has cut a broken robot in half, and given one half to each shop. He wants it whole in a week.\nVOLUME QUESTION:\nANSWER:\nSERIES QUESTION:\n" },
      { id: "b", t: "The last three lines", min: 12, tool: "desk",
        give: "A volume planned as far as chapter 3, with both of its questions", vary: "The LAST three lines of the plan: chapter 4, chapter 5 and the epilogue",
        setup: "This volume is planned as far as chapter 3. Write the last three lines, one or two sentences each. Chapter 4 is the worst moment, and it happens because of chapters 1 to 3. Chapter 5 answers the volume question. The epilogue leaves the series question open.\n\nVolume question: will Kotone fill all sixty seats for one night?\nSeries question: what is in the locked film tin?\n\nPROLOGUE. An empty cinema. A film is running, and nobody is watching it.\n1. Kotone inherits the cinema, so she promises the town a full house within thirty days. Hook: there is a red notice on the door.\n2. She gives tickets away, but only nine people come, and four of them fall asleep. Hook: one old woman stays behind and asks about the tin.\n3. She tells everyone that a famous actor will be there on the last night, so the tickets go fast. Hook: it isn't true.\n4.\n\n5.\n\nEPILOGUE.\n" },
      { id: "c", t: "The last page", min: 15, tool: "desk",
        give: "How the volume ends, and the one thing that is still unknown", vary: "The EPILOGUE only: about 120 words that close the book and open one door",
        setup: "Write the last page of this volume, about 120 words.\n\nHow chapter 5 ended: Kotone went on stage and told everyone the truth. Some people left. The rest rang their friends. Fifty-nine seats were full when the lights went down. She sat in the sixtieth herself. The cinema is saved.\nStill unknown: what is in the locked film tin with her name on it.\n\nStart on Monday morning. First show ONE small thing that is different now. Let it be quiet. Then open one door, and stop. When you finish, delete everything above your own text, so that the counter shows only your words.\n\n---\n\n" }
    ],
    check: { skill: "The volume ends, and one door stays open", rows: ["Does the volume answer its own question?", "Is exactly one bigger question left open?"],
      good: "Your ending may come too fast, and your last line may push too hard. Both are normal. Pass if the volume's own question gets a clear answer, and exactly one bigger question is left open. Ignore whether you would really want to write all of it, and how polished the last page is.",
      ignore: IGNORE } });

  CR.unit("W7", { project: { t: "Volume one, on one page", after: "W7.3",
    brief: "Plan a story of your own at the size of one volume. Use three acts or four parts, whichever suits it. You aren't writing the book: at the end you will have a plan you could follow, and its last page.",
    milestones: ["Who it is about, the volume question and the series question", "The big events, one line each: three acts or four parts", "A line for each chapter, with its small hook", "The last page, about 150 words, with one door open"] } });

  CR.spine();
})();

/* Kurenai OS — data/content/cr-w4.js (AUTHORED)
   Creatives · Writing, Unit 4: Description and the senses. Three lessons (W4.1–W4.3) and the
   unit's project, WHOLE in this one file (loaded on first use): the notes and theory cards, then
   the lessons in js/data/creatives.js's shape, then the spine drawn again. The block types are
   cr-w1.js's (KOS.crTopic). Every example passage is original to KurenaiOS.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Scenes that turn", "Writing 5"], ["Deep characterisation", "Writing 6"], ["Story structure", "Writing 7"]];

  /* ================= W4.1 · One room, one sense ================= */
  C["creatives:W4.1"] = {
    pages: [
      { t: "Take the eyes away", blocks: [
        { p: "Many first descriptions are a list of what the eye sees." },
        { ex: { label: "A list for the eyes", text: "The classroom had twenty desks. There was a blackboard at the front. The walls were white and there was a clock.", note: "Nothing is wrong with it. But it could be any classroom, and nobody seems to be in it." } },
        { p: "One quick way out is to take the eyes away. Choose ONE other sense and tell the whole room through it." },
        { callout: { t: "This lesson's skill", body: "One room, one sense, from the first line to the last." } },
        { p: "This is useful in a visual novel, too. The background picture already shows the room. The text can add what a picture can't: the sound, the smell, the cold." }
      ] },
      { t: "What each sense is good at", blocks: [
        { list: ["Sight: shape, colour, distance. It's the one we reach for first.", "Sound: what is HAPPENING, even behind a door or in the dark.", "Smell: what a place is used for, and what went on there earlier.", "Touch: what is close. Heat, damp, weight, rough, smooth.", "Taste: rare in a room, but dust and salt air count."] },
        { ex: { label: "The same classroom, by sound", text: "A chair leg squeaked. Pencils scratched, two rows of them, then one row, then just his. Somewhere under the floor a pipe knocked. The clock clicked on to the next minute.", note: "Now it's an exam, and he is the last one writing. Nobody said so. The sounds did." } },
        { ex: { label: "The same classroom, by smell", text: "Floor polish, first. Under it, a banana somebody had left in a desk, and the sour cloth they wiped the board with. By the open window, rain on warm concrete.", note: "What the room is for, and what happened in it before we came in." } }
      ] },
      { t: "Name the thing, then what it does", blocks: [
        { p: "\"Noisy\", \"smelly\" and \"uncomfortable\" are labels. They tell the reader your verdict and leave out the room." },
        { p: "In Writing 1 every sentence had someone or something doing one thing. Do the same here: whatever makes the sound is the subject." },
        { pair: { before: "The kitchen was noisy.", after: "A lid rattled on the rice pot.", why: "The label became a thing and a verb." } },
        { pair: { before: "There was a bad smell in the corridor.", after: "The corridor smelled of wet gym shoes.", why: "\"Bad\" is a verdict. Wet gym shoes are something the reader's nose already knows." } },
        { pair: { before: "The bench was uncomfortable.", after: "The slats of the bench pressed through his coat.", why: "We feel what he feels, and decide for ourselves that it's uncomfortable." } }
      ] },
      { t: "Two slips to catch", blocks: [
        { h: "A stray sense" },
        { p: "Sight creeps back in, usually as an adjective." },
        { pair: { before: "The red kettle whistled on the old white stove.", after: "The kettle whistled on the stove.", why: "Red, old and white are for the eyes. In a piece that is sound only, they go. Nothing else had to change." } },
        { h: "The middleman" },
        { p: "\"She heard\", \"he could smell\" and \"I felt\" stand between the reader and the sense." },
        { pair: { before: "She could hear a clock ticking in the next room.", after: "A clock ticked in the next room.", why: "We are already behind her eyes (Writing 2), so we know who hears it." } },
        { callout: { t: "When to keep it", body: "Keep \"she heard\" when the hearing is the event: \"Then she heard it.\" Cut it when it only introduces a sound." } }
      ] },
      { t: "Built in four passes", blocks: [
        { p: "The room: a ramen shop after closing. The sense: sound." },
        { steps: ["LIST what can make a sound: chairs, the shutter, coins, the fridge, a tap.", "Give each one a VERB: chairs clack, the shutter rattles, coins slide, the fridge shudders, the tap drips.", "ORDER them. Here: the big noises first, the quietest last.", "CUT every colour and every \"she heard\"."] },
        { ex: { label: "The result", text: "Chairs clacked on to the tables, one, two, six. The shutter came down in a long rattle and hit the step. Coins slid out of the jar and were counted, twice, under somebody's breath. Then only the fridge. Then the fridge shuddered and gave up, and there was the tap: one drop, a wait, one drop.", note: "Five sources, one sense. The order does something as well: we hear the shop empty." } },
        { callout: { t: "Pick an order", body: "Loud to quiet, near to far, or the order someone would meet them walking in. Any order beats a heap." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at \"The pool before it opens\" usually looks like. It passes this unit's check." },
        { beginner: { text: "The water was slapping on the tiles, slap, slap. There was a hum from the pump and it didn't stop. Nao's feet made a wet noise when she walked. Somewhere a door banged. The caretaker's keys were jingling and then they got quieter. The water was very blue. Rain was hitting the roof really loudly. The clock ticked.", note: "It's short (58 words), with one stray sense (\"very blue\") and some weak verbs, and it reads like a list. But nearly every line is a sound, and you can name what makes each one: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One room, ONE sense, start to finish.", "List five sources first, then write.", "The source is the subject; give it a verb.", "Labels (noisy, nasty, cosy) → the thing itself.", "Hunt for stray colours and shapes.", "Cut \"she heard\" unless the hearing is the event.", "Give the details an order."] }
      ] }
    ],
    flashcards: [
      ["Why try describing a room through one sense other than sight?", "It stops you listing furniture. You have to find what the room is doing, and the reader imagines how it looks."],
      ["What can sound tell a reader that sight can't?", "What is happening out of view: behind a door, round a corner, in the dark."],
      ["What is smell especially good at showing about a place?", "What it is used for, and what went on there earlier."],
      ["How would you fix \"The kitchen was noisy\"?", "Name what makes the noise and give it a verb: \"A lid rattled on the rice pot.\""],
      ["What is the weakness of \"She could hear a clock ticking\"?", "\"She could hear\" stands between the reader and the sound. \"A clock ticked\" is closer."],
      ["When is it right to keep \"she heard\"?", "When the hearing itself is the event, as in \"Then she heard it.\""],
      ["In a sound-only description, why cut \"red\" from \"the red kettle whistled\"?", "Red is for the eyes. It breaks the one sense the piece is told through."]
    ]
  };
  CR.lesson({ id: "W4.1", unit: "W4", title: "One room, one sense", min: 30, skill: "a room told through one sense",
    studies: [
      { id: "a", t: "Catch the stray senses", min: 6, tool: "desk",
        give: "A paragraph told by sound, with four sentences that slip into another sense", vary: "Those FOUR sentences only: turn each into something heard",
        setup: "This paragraph is meant to be SOUND only. Four sentences use another sense. Find them and change each one into something heard. Leave every other sentence alone.\n\nThe new sentence can be about something else in the same place: a wall can't be heard, but a light in the ceiling can hum.\n\nIt was eleven at night in the launderette. One drum turned at the far end, and a zip ticked against the glass each time it came round. The walls were pale green. Rain tapped at the door. The air smelled of washing powder. A coin dropped, rolled and settled. An old man in a brown hat was folding shirts. Behind the counter a radio talked to nobody, too low to catch the words. The bench was cold. Then the drum slowed, clicked and stopped.\n" },
      { id: "b", t: "Lights out", min: 8, tool: "desk",
        give: "A room already described by eye, and someone crossing it", vary: "The SENSE only: the same room, in the same order, by touch",
        setup: "The power has gone. Rewrite this room by TOUCH only: Haru crosses it with his hands out. Keep the same things in the same order. No colours, no light, nothing seen.\n\nHaru crossed his grandfather's study. The desk was dark wood, scratched at one corner. A wool coat hung over the back of the chair. Books were stacked on the floor, some of them open. A fan stood by the wall, switched off. The curtains were thick and grey. He pulled them back, and the window was wet.\n\nYour version, by touch:\n\n" },
      { id: "c", t: "The pool before it opens", min: 12, tool: "desk",
        give: "A room, one person in it, and eight things that can make a sound", vary: "The SOUNDS: about 80 words that tell the room by ear alone",
        setup: "Write about 80 words: one room, through SOUND only. Nothing seen, smelled, touched or tasted. Nothing needs to happen.\n\nThe room: a school swimming pool, ten minutes before it opens.\nWho is there: Nao, the first to arrive, walking along the edge.\nThings that can make a sound (use at least five, or find your own):\n- the water against the tiles\n- the pump\n- a changing-room door\n- wet feet\n- a rope of floats\n- the caretaker's keys\n- the clock\n- rain on the metal roof\n\nYour room:\n\n" }
    ],
    check: { skill: "The whole room comes through one sense", rows: ["Does nearly every detail come through the sense you chose?", "Can you name what makes each sound, or what each hand touches?"],
      good: "It will feel strange to leave your eyes out, and one or two seen things will slip in. Pass if nearly every detail comes through your one sense and has a real thing behind it, not just \"noise\". Ignore whether anything happens: a scene is Writing 5.",
      ignore: IGNORE } });

  /* ================= W4.2 · The detail that does the work ================= */
  C["creatives:W4.2"] = {
    pages: [
      { t: "The list nobody can hold", blocks: [
        { ex: { label: "A full list", text: "On the desk there was a lamp, a pot of pens, a diary, a ruler, a stapler, a plant, two books, a mug and a photo in a frame.", note: "Nine things, and no picture. They all weigh the same, so none of them matters." } },
        { ex: { label: "One detail", text: "The photo on the desk had been turned to face the wall.", note: "One thing. You supplied the rest of the desk yourself, and now you have a question." } },
        { p: "Readers have seen desks before. Give them one or two good details and they build the rest." },
        { callout: { t: "This lesson's skill", body: "Choose ONE exact detail that does the work of the whole list." } }
      ] },
      { t: "Down the ladder", blocks: [
        { p: "An exact detail can be made on purpose. Start with any ordinary thing and climb down." },
        { steps: ["The kind of thing: a drink.", "Which kind: tea.", "THIS one: tea in a mug with no handle.", "What has happened to it: the tea in the mug with no handle has gone cold, with a skin on top."] },
        { p: "The bottom step often does the most, because it holds time. Somebody made that tea and never drank it." },
        { pair: { before: "There were some shoes by the door.", after: "One football boot stood by the door, the mud on it dry.", why: "Which shoes, how many, and what has happened to them." } },
        { pair: { before: "He had an old bag.", after: "One strap of his bag was mended with fishing line.", why: "\"Old\" is a label. The mend shows the bag is old, and that he takes care of it." } },
        { callout: { t: "Once is enough", body: "One exact thing in a paragraph stands out. Five of them compete, and you are back to a list." } }
      ] },
      { t: "A part for the whole", blocks: [
        { p: "The best details are evidence. One small thing stands for a whole room, or for a whole life." },
        { h: "The fact, and a thing that proves it" },
        { list: ["He has stopped keeping track → The calendar on the wall still says March.", "She is expecting someone → Two cups are out, one with a saucer on top to keep it warm.", "The shop is struggling → The tins stand one deep, pulled to the front of the shelf.", "The children have grown → Pencil marks climb the door frame, from below the handle to above their mother's head."] },
        { callout: { t: "Give the thing, then stop", body: "\"The calendar still said March, which showed he had given up\" does the reader's half of the work. Leave the second part out and let them find it." } }
      ] },
      { t: "The any-room test", blocks: [
        { p: "Ask of every detail: would this be true of almost any room like it? If so, the reader has already put it there." },
        { pair: { before: "The bathroom had a sink, a mirror and a toothbrush in a glass.", after: "There were two toothbrushes in the bathroom, and one was still in its wrapper.", why: "Sinks and mirrors come free. A second toothbrush, still wrapped, doesn't. Perhaps somebody is hoping for a guest." } },
        { pair: { before: "The library was quiet and full of books.", after: "In the library, somebody had left a scarf on every chair at the window table.", why: "\"Quiet and full of books\" is every library. The scarves are this one, today." } },
        { steps: ["Write the whole list. It's how you find the good one.", "Cross out whatever any room like it would have.", "Of what is left, keep the one or two that make you ask a question."] }
      ] },
      { t: "From a list to a line", blocks: [
        { p: "The room: a bedroom in a guest house by the sea. What the reader should feel: nobody has stayed here for a long time." },
        { list: ["a bed with a flowered cover", "a wardrobe", "a kettle", "two wrapped soaps", "a window that sticks", "a welcome card with a date on it"] },
        { steps: ["The any-room test crosses out the bed, the wardrobe and the kettle.", "The soaps only prove it's a guest house. Out.", "The window and the card could both say \"nobody has been here\". The card has a date, so it says it best.", "Down the ladder with the card: where is it, and what has happened to it?"] },
        { ex: { label: "The result", text: "On the pillow stood a card that said Welcome, dated the summer before last. The ink had faded on the side nearest the window.", note: "Two sentences, one thing. The bed, the wardrobe and the kettle are still in the room. You put them there." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Say it with a thing\". It passes this unit's check." },
        { beginner: { text: "1. There was a massive pot on the cooker with one potato in it.\n2. Her posters were gone and you could see the marks where they used to be. There was also a box.\n3. The teacher had a drawer full of spare pens and cereal bars for people who forgot theirs.\n4. The shop had three tins left and a sign saying it was closing for ever.", note: "The last one says the fact out loud, and \"There was also a box\" could be any box. But most of these are exact things you can draw a meaning from, and none is a long list: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One or two details, never the whole list.", "Down the ladder: kind → which kind → this one → what has happened to it.", "Any-room test: if every room has it, cut it.", "The best detail is evidence of something.", "Give the thing, then stop. Don't explain it.", "Old, messy and cosy are labels: find the thing behind them."] }
      ] }
    ],
    flashcards: [
      ["Why does a long list of details give a weaker picture than one good one?", "Everything in a list weighs the same, so nothing stands out. One exact detail lets the reader build the rest."],
      ["What are the four steps for making a plain detail exact?", "The kind of thing, which kind, this one, and what has happened to it."],
      ["What is the any-room test?", "Ask whether almost any room like it would have this detail. If so, cut it: the reader has already imagined it."],
      ["You are describing an object. Why is it strong to say what has HAPPENED to it?", "It holds time. Cold tea with a skin on top means somebody made it and never drank it."],
      ["What does it mean for a detail to stand for the whole?", "One small thing is evidence of something bigger, as a calendar still on March shows someone has stopped keeping track."],
      ["Why not add \"which showed that he was lonely\" after a good detail?", "It does the reader's half of the work. The detail has more force when they find the meaning themselves."],
      ["\"He had an old bag.\" How could you show \"old\" instead of saying it?", "Give the thing that proves it: \"One strap of his bag was mended with fishing line.\""]
    ]
  };
  CR.lesson({ id: "W4.2", unit: "W4", title: "The detail that does the work", min: 30, skill: "one exact detail in place of a list",
    studies: [
      { id: "a", t: "Down the ladder", min: 8, tool: "desk",
        give: "Six plain things from one flat, and whose flat it is", vary: "How EXACT each thing is: one sentence each",
        setup: "Take each plain thing down the ladder: which one is it, and what has happened to it? One sentence each. Keep the thing. Don't explain what it means.\n\nExample: a drink → The tea in the mug with no handle has gone cold, with a skin on top.\n\nThe flat belongs to someone who works nights and sleeps in the day.\n\n1. some shoes\n2. a note on the fridge\n3. curtains\n4. a plant\n5. an alarm clock\n6. a plate\n" },
      { id: "b", t: "Cut to two", min: 8, tool: "desk",
        give: "A bedroom described by ten details, every word written", vary: "WHICH TWO details stay",
        setup: "This room is described by ten details. Keep the TWO that tell you most about the person who sleeps here and cut the other eight. You may change a word or two so that what is left joins up.\n\nThere is more than one good answer.\n\nThere was a bed against the wall, with a lamp beside it. There was a desk. A swimming medal hung from the door handle, still in its plastic. The curtains were blue. There was a bin under the desk. Four alarm clocks stood in a row on the shelf, each set five minutes after the last. There was a rug. A wardrobe stood in the corner. A suitcase lay by the door, packed, with dust on the lid.\n\nYour two-detail version:\n\n" },
      { id: "c", t: "Say it with a thing", min: 12, tool: "desk",
        give: "Four places, and the fact the reader should work out about each", vary: "The THING that proves it: one or two sentences each, with the fact never said",
        setup: "For each place, find ONE thing the reader could see that proves the fact. One or two sentences each. Never say the fact itself.\n\n1. A kitchen. The fact: the person who lives here used to cook for five, and now cooks for one.\n\n2. A bedroom. The fact: she is moving out, and has not told anyone yet.\n\n3. A classroom. The fact: this teacher looks after people who forget things.\n\n4. A village shop. The fact: it will close for good this month.\n\n" }
    ],
    check: { skill: "One exact detail does the work of a list", rows: ["Is each detail exact: this one, not just any one?", "Did you stop at one or two details, not a list?"],
      good: "Your first details may be a bit too odd, and you will want to explain them. Both are normal. Pass if most of your details are clearly THIS thing and you stopped at one or two. Ignore whether a reader would guess exactly what you meant, and whether it makes a scene yet.",
      ignore: IGNORE } });

  /* ================= W4.3 · Who is looking? ================= */
  C["creatives:W4.3"] = {
    pages: [
      { t: "Nobody sees the same room", blocks: [
        { p: "There is no one right description of a room. It depends on who has just walked in. Here is one hallway, twice." },
        { ex: { label: "A removal man", text: "Third floor, no lift. A piano, of course. The door was narrow, the corner behind it was worse, and somebody had put down a carpet the colour of milk.", note: "He sees weight, width and trouble. He never mentions the paintings." } },
        { ex: { label: "A girl of six", text: "The table had feet like a lion. Underneath it was a whole other room, and in the other room there was a marble.", note: "She is low down, so she gets the underneath." } },
        { callout: { t: "This lesson's skill", body: "Describe a place so that the reader learns who is looking at it." } },
        { p: "In Writing 2 you held one point of view. This is the same rule for description: only what THIS person would notice, in words THEY would use." }
      ] },
      { t: "What they notice", blocks: [
        { p: "Four things help to decide what someone sees first." },
        { list: ["Their job: a cleaner sees the skirting board.", "What they want: someone who is late sees clocks and doors.", "What they know: a stranger sees a door, the owner sees the door that sticks.", "Where they are: a small child sees the legs of the table."] },
        { pair: { before: "The restaurant had red lamps, twelve tables and a fish tank.", after: "Twelve tables, and nine of them hadn't been cleared. Behind the bar a tap was still running.", why: "A list for nobody became what a waiter sees at the start of a shift: work." } },
        { steps: ["Who is it, and what do they want in the next ten minutes?", "What would they look at first?", "What would they never notice? Leave it out, even if you like it."] }
      ] },
      { t: "Comparisons from their own life", blocks: [
        { p: "When people say what a thing is LIKE, they reach for something they know. So a comparison gives its owner away." },
        { h: "The same fog" },
        { list: ["A baker: like flour when a bag splits.", "A driver: like a windscreen that won't clear.", "A child: like the inside of a pillow."] },
        { pair: { before: "The old lift groaned like a dying dragon.", after: "The old lift groaned like his father getting out of a chair.", why: "He has never met a dragon. The second one comes from his own life, and we meet his father on the way." } },
        { callout: { t: "One a paragraph", body: "Comparisons are strong. Two close together often get in each other's way." } }
      ] },
      { t: "The same street, two moods", blocks: [
        { p: "A mood chooses what we notice, too. So you can show a feeling without naming it." },
        { ex: { label: "After good news", text: "The bakery had its door propped open. Somebody's radio was playing the right song. The traffic lights went green for her, one after another, all the way down the hill.", note: "Everything seems to be on her side." } },
        { ex: { label: "After bad news", text: "The bakery had its door propped open, letting all the heat out. Somebody's radio was on. The traffic lights went green, one after another, and she stood at the crossing and let them.", note: "The same door, radio and lights. No word says how she feels." } },
        { callout: { t: "Try the other weather", body: "Rain for sad and sun for happy is the first idea everybody has. Bad news on a bright morning is often stronger." } }
      ] },
      { t: "Changing the eyes, step by step", blocks: [
        { p: "The place: a garage. In it: tools on hooks, one empty hook, a radio, an oil stain, a calendar of mountains." },
        { p: "Who is looking: a woman who has come back to clear out her father's house." },
        { steps: ["What does she want? To get it over with.", "What does she look at first? The wall of tools, because it was always the first thing she saw.", "What stops her? The empty hook.", "What does she not notice? The radio, the stain, the calendar. All three go."] },
        { ex: { label: "The result", text: "Every tool hung on its own hook, with its outline drawn round it in marker so that nobody could put it back in the wrong place. One outline was empty. She checked the bench, and then the floor, and then she stopped checking, because there was nobody left to tell.", note: "Nobody says she misses him. What she looks for says it." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"One café, two people\". It passes this unit's check." },
        { beginner: { text: "1. The counter still had the dent from the delivery trolley. They had moved the sugar. The clock was five minutes fast like always, she used to set it like that so people wouldn't miss their trains. The new cups were too thin.\n2. The clock said ten past six. There was a table by the door where you could see the platform so he sat there. His bag took up the whole other chair. He was really nervous. The sandwiches cost loads.", note: "Kai's feeling is named out loud (\"really nervous\"), and the two sound a bit alike. But Mrs Oda sees what has changed, and Kai sees the clock and the door. You couldn't swap them: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Who is looking, and what do they want right now?", "First: what they'd notice. Never: what they wouldn't.", "Job, want, knowledge and position choose the details.", "Comparisons come from their own life.", "Mood picks the details. Don't name the mood.", "Test: could you swap the viewer and change nothing? Then it isn't theirs yet."] }
      ] }
    ],
    flashcards: [
      ["Why would two people describe the same room differently?", "Each notices what their job, their want, their knowledge and their position point them to."],
      ["Someone late for a train walks into a café. What do they notice first?", "Things tied to what they want: the clock, the door, the queue."],
      ["What does a comparison tell us besides what a thing is like?", "Who is speaking. People compare things with what they know from their own life."],
      ["How can description show a mood without naming it?", "Let the mood choose which details are noticed, and how they are taken."],
      ["You have a good detail, but the person looking would never notice it. What should you do?", "Leave it out, or save it for somebody who would."],
      ["What quick test shows that a description belongs to its viewer?", "Swap in another viewer. If nothing would need to change, it isn't theirs yet."],
      ["How is choosing what a character notices linked to point of view?", "It is the same rule, used on description: only what this person would notice, in words they would use."]
    ]
  };
  CR.lesson({ id: "W4.3", unit: "W4", title: "Who is looking?", min: 30, skill: "description that shows who is looking",
    studies: [
      { id: "a", t: "Comparisons from their world", min: 6, tool: "desk",
        give: "Six unfinished sentences, each with the person who says it", vary: "The COMPARISON only: finish each one from that person's own life",
        setup: "Finish each sentence with a comparison THIS person would make, from their own job or life. Keep the words you are given.\n\n1. A goalkeeper looks at an empty car park.\nThe car park was as empty as \n\n2. A carpenter picks up snow.\nThe snow felt like \n\n3. A fisherman stands on a crowded train.\nThe crowd moved like \n\n4. A six-year-old hears thunder.\nThe thunder sounded like \n\n5. A piano teacher opens a garden gate.\nThe gate squeaked like \n\n6. A chess player watches two cats on a wall.\nThe cats sat like \n" },
      { id: "b", t: "The same walk, a new mood", min: 10, tool: "desk",
        give: "One walk home, the person, and five things she passes in order", vary: "The MOOD only: tell the walk twice, with the feeling never named",
        setup: "Tell this walk TWICE, in three to five sentences each time. Use the same five things in the same order. Change only the mood. Never name the feeling (no happy, sad, nervous, and so on).\n\nWho: Aya, walking home.\nThe five things: a bus pulling away, a dog tied up outside a shop, a boy bouncing a ball against a wall, a poster coming unstuck, her own front door.\n\n1. She has just heard that she got the part in the play:\n\n\n2. She has just heard that her best friend is moving away:\n\n" },
      { id: "c", t: "One café, two people", min: 12, tool: "desk",
        give: "A café, what is in it, and two people with a reason to be there", vary: "WHO IS LOOKING: about 50 words for each of them",
        setup: "Describe this café twice, in about 50 words each time. Choose what each person would notice and leave the rest out. Never say who they are or how they feel.\n\nThe place: a station café at six in the morning.\nIn it: a long counter, a clock, cups on a shelf, a glass case of sandwiches, a table by the door, a view of the platform, a sugar bowl, a price list, a scratched floor.\n\n1. Mrs Oda, who owned this café for thirty years and sold it last spring. She has not been in since:\n\n\n2. Kai, eighteen, who is leaving home today. His train goes in twenty minutes:\n\n" }
    ],
    check: { skill: "The description shows who is looking", rows: ["Would it have to change if somebody else were looking?", "Did you mostly show the job or the feeling, without naming it?"],
      good: "Your two people may sound alike, and a feeling may get named out loud. That is normal. Pass if what gets noticed clearly belongs to this person and most of the feeling is left for the reader to find. Ignore what happens next (the scene is Writing 5) and their past and secrets (building a whole character is Writing 6).",
      ignore: IGNORE } });

  CR.unit("W4", { project: { t: "A room you know", after: "W4.3",
    brief: "One real room you know well, in three short passes: by one sense, by one exact detail, then through the eyes of someone with a reason to be there. It ends as one description of about 200 words.",
    milestones: ["The room through ONE sense that isn't sight, about 80 words", "A list of ten things in it, cut to the one or two that say most, each made exact", "Someone walks in: about 200 words through their eyes, using the best of both, saved as a second version"] } });

  CR.spine();
})();

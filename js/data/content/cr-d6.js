/* Kurenai OS — data/content/cr-d6.js (AUTHORED)
   Creatives · Graphic design, Unit 6: Covers and posters. Three lessons (D6.1–D6.3) and the unit's
   project, WHOLE in this one file (loaded on first use), laid out as cr-d4.js. The block types are
   cr-w1.js's (KOS.crTopic). Every event, book, name and line of copy is original to KurenaiOS.
   THE PAGE is 1080 by 1528, the shape of A3 and A4 paper and of an A6 paperback (sides 1 : √2). Smaller
   versions of it: 540 by 764, 270 by 382, and the test copies 360 (a third) and 108 (a tenth) wide.
   Computed by program: on A3 (297 mm) one unit of the page is 0.78 pt, on A6 (105 mm) 0.28 pt. A thing
   seen from n times as far away looks 1/n of the size, so 160 at 4 m, 48 at 1.2 m and 16 at 40 cm all
   look like 12.5 pt print held at 40 cm. The widest type sizes are measured in Arial Bold.
   Contrast ratios are the WCAG 2 formula, computed by program, as in cr-d4.js. The rows of █ and ▁
   are cr-d3.js's: █ is a column the item fills, ▁ an empty one.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Buttons and menus", "Design 7"], ["Export formats", "Design 8"]];

  /* ================= D6.1 · One idea, one focal point ================= */
  C["creatives:D6.1"] = {
    pages: [
      { t: "All you get is a glance", blocks: [
        { p: "Nobody sets out to read a poster. They are walking past it. A book cover has the same problem: it is one of forty on a shelf or a screen." },
        { p: "So a poster or a cover has one small job. It has to make somebody stop." },
        { pair: { before: "\"The poster should tell people everything about the race.\"", after: "\"The poster should make people want to come. The details are there once they have stopped.\"", why: "The first asks for a page of text. The second asks for one strong thing, with a few facts under it." } },
        { p: "Design 1 to 4 taught you to put a page in order. This unit is about the moment before anyone reads it." },
        { callout: { t: "This lesson's skill", body: "One thing that is clearly seen first, with everything else behind it." } }
      ] },
      { t: "Say it in one sentence", blocks: [
        { p: "Before you draw anything, finish this sentence in under twelve words: \"Come and…\" for an event, or \"It's about…\" for a book." },
        { ex: { label: "Three ideas in one sentence", text: "The Paper Boat Race: Come and race a boat you folded yourself.\n\nAn open mic night: Come and be bad at something in front of kind people.\n\nA novel: It's about an office that decides where snow falls.", note: "Each one gives you a thing to draw: a folded boat, a microphone, falling snow." } },
        { list: ["If your sentence has \"and also\" in it, you have two ideas. Choose one.", "If you can't draw anything in it, find a more definite word. \"Fun for all the family\" has no picture in it. \"Folded\" has.", "Keep the sentence beside you. Everything on the page has to help it."] },
        { callout: { t: "It isn't the slogan", body: "This sentence is for you. It doesn't have to be printed anywhere." } }
      ] },
      { t: "The focal point", blocks: [
        { p: "The focal point is the place where the eye lands first. Every page has one. If you don't choose it, it will be an accident." },
        { p: "In Design 1 you met what pulls the eye. On a poster, use it much harder. Four ways:" },
        { list: ["Size: not a little bigger. Several times bigger.", "Lightness: the darkest thing on a light page, or the lightest on a dark one.", "Space: an empty area round it, with nothing else in there.", "Difference: one round thing among straight ones, or one spot of colour."] },
        { pair: { before: "A boat, a sun, three ducks, a trophy and some bunting, all about the same size.", after: "One huge folded boat, and nothing near it.", why: "In the first, five things ask for the same glance, so none of them gets it. The ducks weren't bad. They were in the way." } },
        { callout: { t: "Faces", body: "People look at faces, and then often where the face is looking. If your picture has a face in it, that is probably your focal point, so let it look towards the title and not off the page." } }
      ] },
      { t: "First, second, third", blocks: [
        { p: "One thing comes first. Then the eye needs somewhere to go next. Give it three stops." },
        { list: ["First: the picture or the title. One of them, not both.", "Second: the other one.", "Third: what you need to know to act. When and where on a poster, the author on a cover.", "Everything else is small, and waits until somebody comes close."] },
        { ex: { label: "Two ways to do it", text: "The picture goes first: a giant paper boat. Then the title, right under it. Then Sunday, 2 pm.\n\nThe title goes first: PAPER BOAT RACE in huge letters. Then a small boat, sailing along the top of them. Then Sunday, 2 pm.", note: "Both work. What doesn't work is a big boat AND big letters, each trying to go first." } },
        { p: "How do you choose? If your picture is strong, let it go first. If you don't have a good picture, let the words be the picture. Many good posters are only type." },
        { p: "Either way, the title is the first thing anybody READS. That is the whole of the next lesson." }
      ] },
      { t: "What to leave out", blocks: [
        { p: "A poster gets stronger each time something leaves. Take each thing on your list and ask: if this were missing, would anyone fail to come?" },
        { list: ["Stays: what it is, when, where, and the price if there is one.", "Stays, small: one place to find out more.", "Goes: anything that repeats something else (\"Everybody welcome! Don't miss it!\").", "Goes: thanks, history, rules and the full timetable. They belong on the web page, or on a sheet at the door."] },
        { pair: { before: "\"Join us for a fantastic afternoon of fun as we proudly present our annual Paper Boat Race!\"", after: "\"Paper Boat Race\"", why: "Seventeen words become three, so those three can be several times bigger." } },
        { p: "Other people will want things put back. Ask them which of the first three they would make smaller to fit it in. The answer is usually none." },
        { callout: { t: "Count them", body: "Aim for seven things or fewer on a poster, counting the picture as one. A cover often needs only four." } }
      ] },
      { t: "Where should it go?", blocks: [
        { p: "The focal point doesn't have to be in the middle. Here is a poster for an open mic night, laid out three ways. As in Design 3, the solid bar shows how much of the page's width a thing fills. This page has ten columns." },
        { ex: { label: "High: seen first, then the eye falls to the words", text: "▁▁██████▁▁  microphone\n▁▁▁▁██▁▁▁▁  microphone\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁\n█████████▁  title\n██████▁▁▁▁  when and where" } },
        { ex: { label: "Low: heavy at the bottom, with calm space above", text: "█████████▁  title\n██████▁▁▁▁  when and where\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁\n▁▁██████▁▁  microphone\n▁▁▁▁██▁▁▁▁  microphone" } },
        { ex: { label: "In a corner: small, but alone", text: "▁▁▁▁▁▁▁███  microphone\n▁▁▁▁▁▁▁▁█▁  microphone\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁\n█████████▁  title\n██████▁▁▁▁  when and where", note: "The third microphone is half as wide. It still gets noticed, because the space round it does the work that size did before." } },
        { p: "Each one feels different: proud, heavy, lonely. That is a choice about the idea, so go back to your sentence. A night for people who are bad at it? Perhaps the small microphone, alone, is the funny one." }
      ] },
      { t: "Three quick thumbnails", blocks: [
        { p: "A thumbnail is a tiny, rough drawing of a whole page. It takes three minutes, so you can throw it away without minding. That is the point of it." },
        { steps: ["Draw three small boxes the shape of your page.", "In each, draw only shapes: a blob for the picture, a bar for the title, a thinner bar for when and where.", "Put the focal point somewhere different each time.", "Look at all three from across the room.", "Choose one, and say why in one line."] },
        { p: "Make three, always. The first idea is the one that everybody has. The second is the opposite of the first. The third is often the one you use." },
        { callout: { t: "No words, no details", body: "If you are choosing a typeface, you have stopped drawing thumbnails. Go back to bars." } }
      ] },
      { t: "Three ways to check it", blocks: [
        { steps: ["Look away, look back, and point at the first thing you see. Is it the one you chose?", "Squint. Everything but the first and the second should melt into the background.", "Show it to somebody for two seconds and hide it. Ask what it was. If they say the thing in your sentence, it works."] },
        { p: "If the wrong thing wins, don't make the right one shout louder. Make the wrong one quieter: smaller, paler, or gone." },
        { pair: { before: "The date keeps winning, so the boat gets a thick red outline.", after: "The date keeps winning, so the date gets smaller.", why: "Now there is one loud thing on the page, not two." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is done in the Writing Desk, and its list is already there. Studies b and c are each made on a page of their own, 1080 wide and 600 high, white." },
        { p: "On each page, draw three small posters: white boxes with a thin grey outline, each 270 wide and 382 high, all at top 64. Their left sides are at 75, 405 and 735. The strip below them is for your notes." },
        { ex: { label: "D6.1·b · Who wins?", text: "On each small poster put the same four boxes. The numbers are measured from that poster's own top left corner. Every box is 238 wide and starts 16 across.\nPicture: 16 down, 150 high\nTitle: 182 down, 70 high\nWhen and where: 268 down, 50 high\nDetails: 334 down, 32 high\n\nStart with all four in dark grey, #1F1F1F.\n\nNow use only these three greys: #1F1F1F, #8F8F8F and #D9D9D9. On each poster the winner gets the darkest, the second gets the middle one, and the other two get the palest.\nPoster 1: the picture wins\nPoster 2: the title wins\nPoster 3: the when and where wins\n\nUnder each, write what you see first when you squint.", note: "Nothing moves and nothing changes size. The last one is the interesting one: a small box has to beat a big one." } },
        { ex: { label: "D6.1·c · Three thumbnails", text: "The same three small posters, empty again. The parts, the same on each:\nThe boat: a triangle, 120 wide and 90 high, #1F1F1F\nThe title: a bar 238 wide and 60 high, #8F8F8F\nWhen and where: a bar 160 wide and 28 high, #8F8F8F\nDetails: a bar 238 wide and 16 high, #D9D9D9\n\nKeep a margin of 16 all round. Place the boat high on poster 1, low on poster 2, and in a corner on poster 3. Then fit the three bars round it.\n\nPut a star by the best one, and finish the sentence: \"I'd use this one because…\"", note: "Only places change. The boat is the one dark thing, so it comes first wherever it goes. The bars keep their order, title first, and stay close together: they are one group." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three thumbnails\". It passes this unit's check." },
        { beginner: { text: "Poster 1: the boat is in the middle at the top. The three bars are squeezed together at the bottom.\nPoster 2: the bars are at the top and the boat is under them. There is a big gap in between.\nPoster 3: the boat is in the top right corner and the bars are at the bottom. The middle is empty.\nStar on poster 3. \"I'd use this one because the boat looks as if it is getting away.\"", note: "The gaps between the bars aren't even, and poster 1 is what everybody would draw. But on the one with the star the boat is dark and alone, the bars are paler, and the reason is about the idea: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["The job: make one person stop.", "One sentence first. \"And also\" means two ideas.", "Focal point: size, lightness, space, difference.", "Picture or title goes first. Never both.", "Third stop: when and where.", "Seven things or fewer.", "Three thumbnails, three different places.", "Point, squint, two seconds.", "Wrong thing winning? Make IT quieter."] }
      ] }
    ],
    flashcards: [
      ["What is a focal point?", "The place on a page where the eye lands first."],
      ["What one job does a poster or a cover have to do before anything else?", "Make somebody stop. The details are for people who already have."],
      ["Your one-sentence idea for a poster has \"and also\" in it. What does that tell you?", "You have two ideas. Choose one."],
      ["The picture and the title both want to be seen first. What do you do?", "Let one of them go first, and make the other clearly second."],
      ["How do you decide whether something stays on a poster?", "Ask: if this were missing, would anyone fail to come? If not, it goes."],
      ["How can a small picture still be the focal point?", "Leave it alone. The empty space round it does the work that size would do."],
      ["What is a thumbnail, when you are planning a page?", "A tiny, rough drawing of the whole page, made of shapes, in a few minutes."],
      ["The wrong thing on a poster keeps catching the eye. What do you change?", "Make that thing quieter: smaller, paler or gone. Don't make the right one shout."]
    ]
  };
  CR.lesson({ id: "D6.1", unit: "D6", title: "One idea, one focal point", min: 40, skill: "one thing seen first, with everything else behind it",
    studies: [
      { id: "a", t: "Cut the list", min: 10, tool: "desk",
        give: "Everything the organiser wants on a poster for the Paper Boat Race, fifteen things, and the idea in one sentence", vary: "What STAYS, and in which order it is seen: seven things or fewer, and only one of them first",
        setup: "You are planning a poster. The organiser has sent a list of fifteen things. Seven at the most can stay.\n\nTHE IDEA: Come and race a paper boat you folded yourself.\n\nIn each pair of brackets write 1 (seen first), 2 (seen second), 3 (when somebody has stopped) or out. Only ONE thing may be 1, and only one may be 2.\n\n( ) The words: Paper Boat Race\n( ) A picture of one folded paper boat\n( ) A picture of last year's winners\n( ) Sunday, 2 pm\n( ) The mill pond\n( ) Free\n( ) We bring the paper\n( ) Don't miss it!\n( ) Fun for all the family\n( ) The rules, all nine of them\n( ) A short history of the race\n( ) Thank you to our helpers\n( ) Ask about it at the Pond Street café\n( ) The café's opening hours\n( ) A drawing of three ducks\n\nThe thing I found hardest to throw out:\nWhy it isn't needed:\n" },
      { id: "b", t: "Who wins?", min: 10, tool: "outside",
        give: "One small poster made of four grey boxes, drawn three times, with every position and three greys on the notes page \"Material for the studies\"", vary: "Only which GREY each box gets, in " + FREE + ": the picture wins on the first, the title on the second, the when and where on the third. Save the page as a picture and add it here" },
      { id: "c", t: "Three thumbnails", min: 14, tool: "outside",
        give: "A boat, a title, a when and where and some details, as plain shapes with their sizes worked out on the notes page \"Material for the studies\"", vary: "The PLACE of the focal point, in " + FREE + ": high, low, and alone in a corner, with the bars fitted round it. Star the best and say why in one line. Save the page as a picture and add it here" }
    ],
    check: { skill: "One thing comes first", rows: ["In the version you chose, is there ONE thing that clearly comes first?", "Is everything else smaller, quieter or left out?"],
      good: "It is only a plan, so it will look bare and a bit clumsy. That is fine. Pass if you can point at the thing that comes first without thinking, and nothing else is fighting it. In \"Cut the list\", look at what you marked 1. In \"Who wins?\", judge the clearest of the three. Ignore how the letters look: that is the next lesson.",
      ignore: IGNORE } });

  /* ================= D6.2 · A title that leads ================= */
  C["creatives:D6.2"] = {
    pages: [
      { t: "The first words anyone reads", blocks: [
        { p: "Lesson 1 gave the page one focal point. If that is a picture, people LOOK at it first. But whatever they look at, the title has to be the first thing they READ." },
        { p: "That sounds easy, and it goes wrong all the time:" },
        { list: ["The title is a comfortable size on your screen, and tiny on a shelf.", "It lies across the busiest part of the picture.", "A line such as \"From the author of…\" sits above it and is just as big."] },
        { pair: { before: "The picture is finished, and then a space is found for the title.", after: "A space is kept for the title, and then the picture is made round it.", why: "A title that arrives last gets whatever is left over. On your thumbnail the title already has a place. Keep it." } },
        { callout: { t: "This lesson's skill", body: "A title that people read first, even on a tiny copy." } }
      ] },
      { t: "How big is big enough?", blocks: [
        { p: "In this unit the page is 1080 wide and 1528 high. That is the shape of A3 and A4 paper, and very nearly the shape of a small Japanese paperback, which is A6." },
        { p: "The test is a copy 108 wide: a tenth of the page, as small as a cover in a long list on a phone. On that copy every size is a tenth too." },
        { ex: { label: "The same title, on the page and on the copy", text: "Size 60 on the page is 6 on the copy: a grey line\nSize 100 is 10: you can read it if you try\nSize 160 is 16: easy, the size of ordinary text on a web page\nSize 240 is 24: it leads", note: "So this unit's rule is 160 or more on the full page. That is about a seventh of the page's width." } },
        { p: "It will feel far too big while you work, because you are sitting right in front of it. Trust the copy, not the feeling." },
        { callout: { t: "Smaller pages", body: "The rule shrinks with the page. On a cover 540 wide it is 80. On a thumbnail 270 wide it is 40." } }
      ] },
      { t: "Short lines make big letters", blocks: [
        { p: "A title is as big as its LONGEST line lets it be. Here is one title on a page 1080 wide, with margins of 60, so there are 960 to fill." },
        { ex: { label: "A Short History of Puddles", text: "All on one line: the biggest size that fits is 75\n\nA Short History\nof Puddles\nThe biggest size is 130\n\nA Short\nHistory\nof Puddles\nThe biggest size is 187", note: "Measured in Arial Bold. The same words, two and a half times bigger, just by pressing Enter twice. Only the last one passes 160." } },
        { p: "Nothing was cut and nothing was squeezed. A page is taller than it is wide, so let the title use the height." },
        { p: "Bring the lines close together. The leading of 1.5 from Design 2 (the distance from one line to the next) is for paragraphs. A big title wants about 1.0 to 1.1, so that it reads as one block." },
        { p: "Then check that no tail, as in g or y, hits a letter below." },
        { callout: { t: "Never stretch it", body: "Pulling a title wider makes its letters look wrong. Change the breaks or change the typeface." } }
      ] },
      { t: "Break it where you'd breathe", blocks: [
        { p: "Every break is a tiny pause. So break between groups of words that belong together. Say the title out loud and listen for the pauses." },
        { pair: { before: "A Short / History of / Puddles", after: "A Short / History / of Puddles", why: "\"Of\" belongs to \"Puddles\". Left at the end of a line, it hangs there waiting for something." } },
        { list: ["Keep small words (the, a, of, to, and) with the word AFTER them.", "Keep a name together: \"Pond / Street\" is two things, \"Pond Street\" is a place.", "If one word matters most, try giving it a line of its own.", "Three or four short lines are fine. A poster isn't a paragraph."] },
        { p: "Sense and size will sometimes pull in different directions. The breaks that let you go biggest may leave a small word alone. Try both, look at the small copies, and choose the one that you understand sooner." },
        { callout: { t: "A trick for small words", body: "\"The\", \"of\" and \"and\" can be set at half the size and tucked beside a big word. Do it once in a title. Twice looks like a puzzle." } }
      ] },
      { t: "Give it a calm place", blocks: [
        { p: "Design 4 said that no single colour is safe all over a photo. So don't look for a magic colour. Look for a calm place." },
        { p: "A calm place is a part of the picture that is one even tone, and big enough for the whole title:" },
        { list: ["A clear sky, a wall, water, a floor, a shadow, somebody's plain coat.", "Not leaves, crowds, windows or a pattern.", "Not half on and half off something. Either the title is clearly beside a shape, or clearly on it."] },
        { p: "If you are making the picture yourself, build the place in. Move the horizon down and you have more sky." },
        { ex: { label: "The words sit in the empty part", text: "█████████▁  title, on plain sky\n██████▁▁▁▁  title, second line\n▁▁▁▁▁▁▁▁▁▁  sky\n▁▁▁▁▁▁▁██▁  a small house\n██████████  a hill", note: "The house is on the right, so the title's second line is short and stops well before it. Neither has to move for the other." } },
        { callout: { t: "Near the edge is fine. On the edge isn't", body: "Keep the title inside the page's margins, like everything else." } }
      ] },
      { t: "Check the worst spot", blocks: [
        { p: "A picture is rarely one flat colour, even where it looks calm. So check the title's contrast at the spot where it is WORST, not where it is best." },
        { ex: { label: "White letters on an evening sky", text: "At the top: #FFFFFF on #24406B is 10.39 : 1\nHalf way down: #FFFFFF on #7A6A8A is 4.93 : 1\nNear the horizon: #FFFFFF on #F2B27A is 1.84 : 1", note: "The first line of the title is perfect and the last one has gone. Move the title up. It is much simpler than fixing the colours." } },
        { p: "A title this big only needs 3 : 1, by the numbers in Design 4. On a picture, aim for 4.5 anyway: there is always a spot you didn't check." },
        { p: "No calm place at all? You can lay a black shape over the picture and turn its opacity down. Opacity is how solid a thing is: 0% is invisible and 100% is solid." },
        { ex: { label: "White words over the brightest thing there is, pure white", text: "Under a black layer at 50%, white becomes #808080. #FFFFFF on #808080 is 3.95 : 1.\nAt 55% it becomes #737373. #FFFFFF on #737373 is 4.74 : 1.", note: "So from 55% up, white words pass on any picture at all. The price is a darker, duller picture, so cover only the part behind the title." } }
      ] },
      { t: "Lettering that belongs to the picture", blocks: [
        { p: "Sometimes a title is readable and still looks stuck on, like a label on a jar. Give it one or two things in common with the picture:" },
        { list: ["Weight: a picture made of big solid shapes wants thick letters. A fine pencil drawing can take thin ones, if they still pass the small copy.", "Colour: take the title's colour from something in the picture.", "An edge: line the title up with something you can see, such as the side of a house or the line of the horizon.", "Mood: choose the typeface with your three words, as in Design 2."] },
        { pair: { before: "A soft drawing of a sleeping cat. The title is in red capitals with a white outline and a shadow.", after: "The same drawing. The title is in thick, round letters, in the dark brown of the cat's ears.", why: "The brown was already there, and round letters suit a curled-up cat. Now one person seems to have made both." } },
        { p: "Outlines, shadows, glows and curved text are nearly always a rescue. If a title needs one, it is in the wrong place, or it is the wrong colour." },
        { callout: { t: "One display face, one plain one", body: "The title may have personality. Everything else on the cover is in the plain face, or it competes." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "All three studies use one page: 1800 wide and 1080 high, white. It holds three covers, each 540 wide and 764 high, all at top 45, with their left sides at 45, 630 and 1215." },
        { p: "When the covers are done, group each one and put a copy of it, 108 wide and 153 high, right below it at top 849. Everything has to shrink together, words too: use your app's way of scaling a whole group. Or save the cover as a picture, and place that at 108 wide." },
        { p: "Judge the copies with your app's zoom at 100%, or they aren't really 108 wide. All the numbers below are measured from a cover's own top left corner." },
        { ex: { label: "D6.2·a · Three sizes", text: "Each cover: background #1F3A56. Four yellow squares, #F2C84B, 70 by 70, for the lit windows: at 330 and 430 across, 520 and 620 down.\nThe title, on two lines, white, in one plain bold typeface, 30 across and 40 down:\nThe Snow\nOffice\nThe author, Hana Lindqvist: size 20, white, 30 across and 704 down\n\nCover 1: title size 40\nCover 2: title size 70\nCover 3: title size 100\nPut the lines as far apart as the type is big: leading 1.0.\n\nUnder the small copies, write which is the smallest title you can still read, and which one leads.", note: "On the copies the titles are 8, 14 and 20. At 100, \"The Snow\" is 472 wide in Arial Bold. If it is wider than 480 in your typeface, use the biggest size that fits." } },
        { ex: { label: "D6.2·b · Three breaks", text: "Each cover: background #F4E9CD, and one title in #1F1F1F, in a plain bold typeface, 30 across and 40 down, leading 1.0:\nThe Fox Who Borrowed Tuesday\n\nBreak it in three different ways. Every line has to fit in 480. The biggest size, in Arial Bold, if the longest line is:\nFox Who Borrowed Tuesday: 35\nWho Borrowed Tuesday: 41\nThe Fox Who Borrowed: 42\nFox Who Borrowed: 52\nBorrowed Tuesday: 53\nWho Borrowed: 67\nThe Fox Who: 76\nBorrowed: 102\n\nMake each title as big as its longest line allows. Star the one that works best on the small copy and still sounds right.", note: "You choose only the breaks. The size follows from them, and all the words in one title are the same size." } },
        { ex: { label: "D6.2·c · A calm place", text: "The same picture on each cover:\n1. The sky: the whole cover, #1B2A41\n2. The moon: a circle 200 wide, #F4E9CD, 290 across and 50 down\n3. The snow: a rectangle 540 wide and 184 high, #DCE6EE, 580 down\n4. The office: a rectangle 140 wide and 120 high, #5B7A94, 60 across and 460 down\n5. Its lit window: a square 40 wide, #F2C84B, 110 across and 500 down\n\nThe title, on two lines, plain and bold, size 80, leading 1.0, so it is 160 high:\nThe Snow\nOffice\n\nIt is white on the sky and #1F1F1F on the snow:\n#FFFFFF on #1B2A41 is 14.44 : 1\n#1F1F1F on #DCE6EE is 13.03 : 1\n#FFFFFF on #F4E9CD is 1.21 : 1\n#FFFFFF on #5B7A94 is 4.51 : 1\n\nTry the title in three different places. On purpose, let it cross the moon on one of them. Star the best.", note: "The picture, the words and the size stay the same. Try left, right, high and low before you settle." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"A calm place\". It passes this unit's check." },
        { beginner: { text: "Cover 1: the title is at the top, across the moon. The last two letters of \"Snow\" have gone.\nCover 2: the title is in the sky between the moon and the office, on the left. White.\nCover 3: the title is down on the snow, in near-black. It only just fits.\nStar on cover 2.\nOn the small copies I can read 2 and 3.", note: "On cover 2 the title is a bit close to the roof, and it isn't lined up with anything. But all of it is on plain sky, it reads on the copy 108 wide, and it is the first thing you read: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["The title is the first thing anybody READS.", "The test: a copy 108 wide.", "160 or more on a 1080 page. 80 on 540, 40 on 270.", "Longest line too long? Break it. The size goes up.", "Small words stay with the word after them.", "Leading 1.0 to 1.1. Never stretch.", "A calm place first, then a colour.", "Check contrast at the worst spot.", "Share a weight, a colour or an edge with the picture.", "Outline or shadow? Move the title instead."] }
      ] }
    ],
    flashcards: [
      ["The picture is the focal point of a poster. What must still be true of the title?", "It is the first thing that people READ."],
      ["How do you test whether a cover's title is big enough?", "Make a copy a tenth of the size, 108 wide, and try to read the title on it."],
      ["What is this unit's smallest title size on a page 1080 wide, and why?", "160. On the copy a tenth of the size that is 16, which is easy to read."],
      ["A long title comes out too small. How do you make it bigger without cutting any words?", "Break it into shorter lines. The longest line decides how big the type can be."],
      ["Where should a small word such as \"of\" go when you break a title?", "On the same line as the word after it, so that it isn't left hanging."],
      ["What leading suits a big title?", "About 1.0 to 1.1, so that the lines read as one block."],
      ["A title lies on a sky that fades from dark to light. Where do you check its contrast?", "At the worst spot: wherever the sky's lightness is closest to the letters'."],
      ["A title is readable but looks stuck on. What do you do?", "Give it something in common with the picture: a weight, a colour, an edge or a mood."],
      ["What does an outline or a shadow on a title usually tell you?", "That the title is in the wrong place or the wrong colour. Move it to a calm part."]
    ]
  };
  CR.lesson({ id: "D6.2", unit: "D6", title: "A title that leads", min: 50, skill: "a title that is read first, even on a tiny copy",
    studies: [
      { id: "a", t: "Three sizes", min: 14, tool: "outside",
        give: "A cover for a novel called The Snow Office, drawn three times, with every colour and position on the notes page \"Material for the studies\"", vary: "Only the SIZE of the title, in " + FREE + ": 40, 70 and 100, each with a copy 108 wide below it. Write which is the smallest you can still read, and which one leads. Save the page as a picture and add it here" },
      { id: "b", t: "Three breaks", min: 14, tool: "outside",
        give: "A title of five words on a plain cover, and the biggest size that fits for each longest line. It is all on the notes page \"Material for the studies\"", vary: "Only WHERE THE LINES BREAK, in " + FREE + ": three different ways, each as big as its longest line allows, with a copy 108 wide below it. Star the best. Save the page as a picture and add it here" },
      { id: "c", t: "A calm place", min: 16, tool: "outside",
        give: "A night picture made of five flat shapes, a title, and its contrast on each part of the picture. The numbers are on the notes page \"Material for the studies\"", vary: "Only the PLACE of the title, in " + FREE + ": three tries, one of them across the moon on purpose, each with a copy 108 wide below it. Star the best. Save the page as a picture and add it here" }
    ],
    check: { skill: "The title is read first", rows: ["In the version you chose, can you read the whole title on the copy 108 wide?", "Is every letter of it on a calm part of the page that it stands out from?"],
      good: "The typeface may be an ordinary one, and it may all feel too big. That is fine. Pass if, in the version you chose, the title is the first thing you read, big or small. In \"Three sizes\", that is the one you said leads. Ignore the tries you didn't choose, how good the picture is, and the smaller lines: those are the next lesson.",
      ignore: IGNORE } });

  /* ================= D6.3 · Three distances ================= */
  C["creatives:D6.3"] = {
    pages: [
      { t: "One page, three readers", blocks: [
        { p: "A poster is read three times: from across the room, from a few steps away, and from right in front of it. Most people stop after the first." },
        { list: ["Far, about 4 metres: what is it? The picture and the title.", "Middle, about 1.2 metres: is it for me? When and where.", "Near, about 40 centimetres: what do I do? The price, what to bring, who to ask."] },
        { p: "Each reader needs something different, and each comes closer only if the last answer was interesting." },
        { pair: { before: "The title, the date and the small print are three sizes, but all fairly close together.", after: "The title works at 4 metres, the date at 1.2, and the small print only when you are there.", why: "In Design 1 the three sizes made an order. Here each size also has a distance." } },
        { callout: { t: "This lesson's skill", body: "The title reads from far away, and every other line keeps its place behind it." } }
      ] },
      { t: "Walk away without getting up", blocks: [
        { p: "A thing ten times as far away looks a tenth of the size. So you can see your poster from across the room without leaving your chair: make it smaller." },
        { ex: { label: "The copies to make of a page 1080 wide", text: "Far, 4 metres: a tenth, 108 wide\nMiddle, 1.2 metres: a third, 360 wide\nNear, 40 centimetres: the page itself", note: "4 metres is ten times 40 centimetres, and 1.2 metres is three times. The copy a tenth of the size is the one you know from lesson 2. Look at the copies with the zoom at 100%." } },
        { p: "Now the sizes. Printers measure type in points: 1 point (pt) is a 72nd of an inch. On an A3 poster, 297 mm wide, our sizes print like this:" },
        { ex: { label: "The smallest size for each distance, on A3", text: "Size 160 prints at 125 pt. From 4 metres it looks like 12.5 pt.\nSize 48 prints at 37 pt. From 1.2 metres it looks like 12.5 pt.\nSize 16 prints at 12.5 pt. Close up, it is 12.5 pt.", note: "\"Looks like\" means compared with print held 40 centimetres away. 12 pt is the smallest size that UK guides to clear print allow, for readers whose sight isn't perfect." } },
        { p: "So 160 for a title wasn't an accident. It is ordinary reading size, seen from across a room." },
        { callout: { t: "Printed on A4?", body: "Everything is 71% as wide, so it works from 71% as far: about 2.8 metres and not 4." } }
      ] },
      { t: "Three sizes, three jobs", blocks: [
        { p: "Choose one size for each distance and use no others. A good set for our page:" },
        { list: ["Title: 160 or more.", "When and where: 48 to 64.", "Everything else: 28."] },
        { p: "Why 28, if 16 would do close up? Because the same picture will also be sent to phones. At 390 wide, 28 is seen at about 10, and 16 at about 6." },
        { ex: { label: "The set 176, 56 and 28 on the copies", text: "The page: 176, 56, 28\nA third: 59, 19, 9\nA tenth: 18, 6, 3", note: "On the third you can read two of them. On the tenth, only one. That is exactly what you want: one more answer at every step." } },
        { pair: { before: "\"It's all important, so it's all size 56.\"", after: "\"The date is 56. Bring a jacket is 28.\"", why: "If a line is only useful to somebody who has already decided to come, it can wait until they are close." } },
        { callout: { t: "Don't fill the gap between", body: "A line at 90 belongs to nobody: too small for far, too loud for near." } }
      ] },
      { t: "The parts of a front cover", blocks: [
        { p: "A book has three distances too: a tiny picture in a list, the book in your hand, and your nose right up to it. But its parts are different." },
        { p: "A light novel is a short illustrated novel, a kind first made popular in Japan. Its cover often has all of these:" },
        { list: ["The title.", "The series line: which set of books it belongs to.", "The volume number.", "The writer, and the artist.", "The publisher's name or logo, very small."] },
        { ex: { label: "The Snow Office, sorted by how loud each part is", text: "1. The Snow Office\n2. The number 1\n3. Hana Lindqvist, and pictures by Sol Perera\n4. A Weather Bureau story\n5. Small Lamp", note: "Title, number, people, series, publisher. The number is loud because somebody with volumes 1 to 6 at home needs to find 7." } },
        { p: "If a writer is famous, publishers often turn it round and make the name the biggest thing. Yours isn't famous yet, so let the title lead." },
        { callout: { t: "Small on a book is smaller than small on a poster", body: "Our page is 1080 wide, but an A6 paperback is only 105 mm. Size 28 prints at under 8 pt there. On a book cover, use 40 or more: about 11 pt." } }
      ] },
      { t: "Keep the small parts in order", blocks: [
        { p: "Four or five small parts can spread over a cover like crumbs. Three habits stop that." },
        { steps: ["Group them. The series line and the number go with the title. The writer and the artist go together. The publisher goes alone.", "Give each group one place, on an edge you already use.", "Give them all one typeface. The number may be big. The rest share two sizes at most."] },
        { ex: { label: "Scattered", text: "█████▁▁▁▁▁  series line\n▁▁████████  title\n▁████▁▁▁▁▁  writer\n▁▁▁▁▁▁▁██▁  number\n▁▁▁██▁▁▁▁▁  publisher\n▁▁▁▁▁▁████  artist", note: "Six parts, six left edges. Nobody can tell what goes with what." } },
        { ex: { label: "In three groups, on one left edge", text: "█████▁▁▁▁▁  series line\n█████████▁  title\n██▁▁▁▁▁▁▁▁  number\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁  the picture fills all this\n▁▁▁▁▁▁▁▁▁▁\n█████▁▁▁▁▁  writer\n████▁▁▁▁▁▁  artist\n▁▁▁▁▁▁▁▁██  publisher", note: "Three groups. Everything starts on one left edge, except the publisher, alone in its corner." } },
        { callout: { t: "It is a promise to volume two", body: "Next time the picture, the number and perhaps the colours change. The places don't. That is what makes a row of books look like a set." } }
      ] },
      { t: "The spine", blocks: [
        { p: "The spine is the narrow side that faces out on a shelf. There, it is the whole cover." },
        { p: "Its width comes from the paper. One big print service allows 0.0635 mm for every page on cream paper:" },
        { ex: { label: "A book of 200 pages", text: "200 × 0.0635 = 12.7 mm\nOn our page 105 mm is 1080, so 12.7 mm is about 130.", note: "A strip 130 wide and 1528 high. The same service wants 1.6 mm clear on each side of the words, which is about 16. That leaves 98. It prints no words at all on the spine of a book with fewer than about 80 pages." } },
        { list: ["Put the title first, as big as the width lets you.", "Then the number, then the writer. The publisher goes at the foot.", "Everything sits on one centre line.", "No more than a word or two of anything else."] },
        { p: "A title too long to sit across the spine runs along it, from top to bottom. An international standard (ISO 6357) asks for that. Then you can read it when the book lies on a table with its front cover up. Some books run upwards instead." },
        { callout: { t: "Design it lying down", body: "Draw the spine as a long flat strip and type normally, from left to right. When it is finished, turn the whole strip a quarter turn clockwise. The left end becomes the top." } }
      ] },
      { t: "Learn from a cover you own", blocks: [
        { p: "Musicians learn by playing other people's songs. Designers copy layouts for the same reason: you notice things when you measure them that you never see when you look." },
        { p: "Study b asks you to copy the TYPE of a real cover: how big the words are and where they sit. The picture becomes one flat box." },
        { steps: ["Choose a cover whose title leads, on a book, a game or a manga that you own. Measure its width in millimetres.", "Divide 1080 by that width. That is how big one millimetre is on your page.", "Measure each line of words: how far from the left, how far from the top, and how tall its capital letters are. Multiply.", "Place them, in the nearest free typeface you can find."] },
        { ex: { label: "A cover 105 mm wide", text: "1080 ÷ 105 = 10.3\nThe title starts 8 mm from the left: 8 × 10.3 = 82\nIts capitals are 9 mm tall: 9 × 10.3 = 93", note: "A type size isn't the height of a capital, as you saw in Design 5. Draw a box 93 high and change the type size until a capital fits it." } },
        { callout: { t: "It's a study, so say so", body: "The layout belongs to the person who designed it. Write on the page that it is a study and which cover it copies. Don't share it as your own work, and don't hand it in for your project." } }
      ] },
      { t: "Material for the studies", blocks: [
        { ex: { label: "D6.3·a · Six lines, three sizes", text: "Page: 1800 wide and 1656 high, pale grey, #F2F2F2. The poster is a white box, 1080 by 1528, at left 64, top 64. Its own margins are 64, so every line starts at left 128. Text in #1F1F1F, one plain typeface.\n\nFrom top to bottom. All six lines are size 56 now. The title counts as one of them:\nPaper Boat Race (on two lines: Paper Boat / Race)\nThe picture: a rectangle 952 wide and 560 high, #1F4E5F, with a white triangle on it, 320 wide and 240 high\nFold it. Float it. Lose gracefully.\nSunday, 2 pm\nThe mill pond\nFree. We bring the paper.\nAsk about it at the Pond Street café.\n\nGive each line one of three sizes: 176, 56 or 28. Only the title is bold, with leading 1.0. Leave a gap of 8 between Sunday, 2 pm and The mill pond, and 32 between all the rest.\n\nThen group the poster and put two copies beside it, both at top 64: one 360 wide and 509 high, at left 1208, and one 108 wide and 153 high, at left 1632.", note: "At 176, \"Paper Boat\" is 929 wide in Arial Bold, and there is room for 952. If your typeface is wider, go down a little. The sizes are your only choice." } },
        { ex: { label: "D6.3·b · A cover you own", text: "Page: 1080 wide. For the height, multiply your cover's height by the same number as everything else, and add 200 at the bottom for a strip.\n\nThe picture: one flat box, in its main colour.\nThe words: every line on the front, in the same place and the same size as on the real one. If there are more than six lines, do the six biggest. Black or white, whichever stands out from the box.\nIn the strip, on the left, the label: STUDY of (the title), front cover. Not my design.\nIn the strip, on the right, a copy of the cover 108 wide.\n\nThen write one thing you noticed only because you measured it.", note: "Leave out logos: a plain box in the right place is enough. Being 5 or 10 out doesn't matter." } },
        { ex: { label: "D6.3·c · The spine", text: "Page: 1656 wide and 1220 high, white. Three spines lying down, each 1528 wide and 130 high, #1B2A41, at left 64 and tops 64, 258 and 452.\n\nThe four parts, all white, on the centre line of the strip:\nThe Snow Office (size 72, bold, 564 wide in Arial Bold)\n1 (size 72, bold)\nHana Lindqvist (size 48)\nSmall Lamp (size 40)\n\nKeep 64 empty at each end. Remember that the left end will be the top.\nArrange the four parts in three different ways. Star the best.\n\nMake a copy of that one 509 wide and 43 high, turn it a quarter turn clockwise, and put it under the others at top 646.", note: "The copy is a third of the size: the book on a shelf, three times as far away as in your hand. Only the places change: the order of the parts and the gaps between them." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Six lines, three sizes\". It passes this unit's check." },
        { beginner: { text: "The title is 176 and bold. Sunday, 2 pm and The mill pond are 56.\n\"Free. We bring the paper.\" is 56 too, because it's free!\nThe other two lines are 28.\nI forgot the gap of 8, so there is 32 between every line, even Sunday and the mill pond.\nOn the copy 360 wide I can read everything but the two small lines. On the one 108 wide I can only read the title.", note: "Sunday and the mill pond belong together, so they do want that 8, and \"Free\" is a bit loud. But they are still next to each other, and each copy gives you one step of the answer, in the right order: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Far: what is it? Middle: is it for me? Near: what do I do?", "4 metres = a tenth. 1.2 metres = a third.", "Poster sizes: 160 or more, 48 to 64, and 28.", "An A6 cover: nothing under 40.", "Cover order: title, number, people, series, publisher.", "Three groups, one edge, one typeface.", "Next volume: same places.", "Spine: title, number, writer, publisher. It reads downwards.", "Copying a layout is a study. Label it."] }
      ] }
    ],
    flashcards: [
      ["What does a poster tell people from far away, from a few steps away, and from close up?", "What it is, then when and where, then the details."],
      ["How can you see a poster from 4 metres away without leaving your chair?", "Make a copy a tenth of the size. From ten times as far away, everything looks a tenth as big."],
      ["Which line of a poster may be the smallest?", "One that is useful only to somebody who has already decided to come."],
      ["Which parts, besides the title, may a light novel's front cover have?", "A series line, a volume number, the writer, the artist and the publisher."],
      ["How do you stop the small parts of a cover from looking scattered?", "Put them in two or three groups, on an edge you already use, in one typeface."],
      ["What stays the same on volume two, so that the books look like a set?", "The places of the parts. The picture, the number and the colours may change."],
      ["What goes on a spine, in order from the top?", "The title, the number, the writer, and the publisher at the foot."],
      ["Which way do the words on a spine run, and why?", "From top to bottom, so that you can read them when the book lies with its front cover up."],
      ["Why does small text on an A6 cover need a bigger size than on an A3 poster?", "The same page prints much smaller: size 28 is about 22 pt on A3 and under 8 pt on A6."]
    ]
  };
  CR.lesson({ id: "D6.3", unit: "D6", title: "Three distances", min: 50, skill: "words that keep their order, from across the room to close up",
    studies: [
      { id: "a", t: "Six lines, three sizes", min: 15, tool: "outside",
        give: "The Paper Boat Race poster with its picture, its words and its order fixed, and every line the same size. It is all on the notes page \"Material for the studies\"", vary: "Which of three SIZES each line gets, in " + FREE + ": 176, 56 or 28. Put a copy a third and a tenth of the size beside it, save the page as a picture and add it here" },
      { id: "b", t: "A cover you own", min: 18, tool: "outside",
        give: "Any real cover you own, whose designer has already decided everything, and the way to measure it on the notes page \"Learn from a cover you own\"", vary: "Only the LAYOUT OF THE WORDS: copy their sizes and places in " + FREE + ", with one flat box for the picture. Label it as a study and not your own design, save it as a picture and add it here" },
      { id: "c", t: "The spine", min: 14, tool: "outside",
        give: "The spine of The Snow Office, three times, with its four parts and their sizes on the notes page \"Material for the studies\"", vary: "Only the PLACES of the four parts along it, in " + FREE + ": their order, and the gaps between them. Try three, star the best and turn a small copy of it upright. Save the page as a picture and add it here" }
    ],
    check: { skill: "The words keep their order at every distance", rows: ["On the smallest copy, are the title's words still the first thing you read?", "Up close, are the other words clearly quieter, and near the ones they belong with?"],
      good: "It may look ordinary, and one line may still be a size too loud. That is fine. Pass if the title is the last thing left when the page gets small, and the other lines follow in an order you can explain. Ignore how good the picture is, and small slips in measuring.",
      ignore: IGNORE } });

  CR.unit("D6", { project: { t: "A poster or a cover, twice", after: "D6.3",
    brief: "Choose one. Either a poster for an event you invent, or the front cover, in the style of a light novel, for a story of your own: the piece you finished in Writing 9 would fit well. Make it in " + FREE + ", 1080 by 1528. The picture is your own: flat shapes, a drawing or a photo you took. The title is 160 or more, and a poster's small lines are 28 or more, a cover's 40. Then make a second version that changes one big thing: what goes first, where the focal point is, or how the title breaks.",
    milestones: ["One sentence, a list of what stays, and three thumbnails with the best one starred", "The page in greys: the title reads on the copy 108 wide, the other lines in order", "Version one, finished: your picture, a palette with jobs, every part in its place", "Version two, one big change. Both side by side, with copies a third and a tenth"] } });

  CR.spine();
})();

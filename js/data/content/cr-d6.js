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
        { ex: { label: "Three ideas in one sentence", text: "The Paper Boat Race: Come and race a boat you folded yourself.\n\nAn open mic night: Come and be bad at something in front of kind people.\n\nA novel: It's about an office that decides where snow falls.", note: "Each one has a thing in it that you could draw: a folded boat, a microphone, falling snow." } },
        { list: ["If your sentence has \"and also\" in it, you have two ideas. Choose one.", "If you can't draw anything in it, find a more definite word. \"Fun for all the family\" has no picture in it. \"Folded\" has.", "Keep the sentence beside you. Everything on the page has to help it."] },
        { callout: { t: "It isn't the slogan", body: "This sentence is for you. It doesn't have to be printed anywhere." } }
      ] },
      { t: "The focal point", blocks: [
        { p: "The focal point is the place where the eye lands first. Every page has one. If you don't choose it, it will be an accident." },
        { p: "You already know what pulls the eye, from Design 1. On a poster, use the same four much harder:" },
        { list: ["Size: not a little bigger. Several times bigger.", "Contrast: the darkest thing on a light page, or the lightest on a dark one.", "Space: an empty area round it, with nothing else in there.", "Difference: one round thing among straight ones, or one spot of colour."] },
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
        { pair: { before: "\"Join us for a fantastic afternoon of fun as we proudly present our annual Paper Boat Race!\"", after: "\"Paper Boat Race\"", why: "Sixteen words become three, so those three can be several times bigger." } },
        { p: "Other people will want things put back. Ask them which of the first three they would make smaller to fit it in. The answer is usually none." },
        { callout: { t: "Count them", body: "Aim for seven things or fewer on a poster, counting the picture as one. A cover often needs only four." } }
      ] },
      { t: "Where should it go?", blocks: [
        { p: "The focal point doesn't have to be in the middle. Here is one page, laid out three ways. As in Design 3, the solid bar shows how much of the page's width a thing fills. This page has ten columns." },
        { ex: { label: "High: seen first, then the eye falls to the words", text: "▁███████▁▁  boat\n▁▁█████▁▁▁  boat\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁\n█████████▁  title\n██████▁▁▁▁  when and where" } },
        { ex: { label: "Low: heavy at the bottom, with calm space above", text: "█████████▁  title\n██████▁▁▁▁  when and where\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁\n▁███████▁▁  boat\n▁▁█████▁▁▁  boat" } },
        { ex: { label: "In a corner: small, but alone", text: "▁▁▁▁▁▁▁███  boat\n▁▁▁▁▁▁▁▁█▁  boat\n▁▁▁▁▁▁▁▁▁▁\n▁▁▁▁▁▁▁▁▁▁\n█████████▁  title\n██████▁▁▁▁  when and where", note: "The third boat is less than half as wide. It still gets noticed, because the space round it does the work that size did before." } },
        { p: "Each one feels different: proud, heavy, lonely. That is a choice about the idea, so go back to your sentence. A boat race on a wide pond? Perhaps the small boat, alone, is the funny one." }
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
        { p: "Study a is done in the Writing Desk, and its list is already there. Studies b and c are made on one page, 1080 by 1080, white." },
        { p: "On it, draw three small posters: white boxes with a thin grey outline, each 270 wide and 382 high, all at top 64. Their left sides are at 75, 405 and 735." },
        { ex: { label: "D6.1·b · Who wins?", text: "On each small poster put the same four boxes. The numbers are measured from that poster's own top left corner. Every box is 238 wide and starts 16 across.\nPicture: 16 down, 150 high\nTitle: 182 down, 70 high\nWhen and where: 268 down, 50 high\nDetails: 334 down, 32 high\n\nStart with all four in dark grey, #1F1F1F.\n\nNow use only these three greys: #1F1F1F, #8F8F8F and #D9D9D9. On each poster the winner gets the darkest, the second gets the middle one, and the other two get the palest.\nPoster 1: the picture wins\nPoster 2: the title wins\nPoster 3: the when and where wins\n\nUnder each, write what you see first when you squint.", note: "Nothing moves and nothing changes size. The last one is the interesting one: a small box has to beat a big one." } },
        { ex: { label: "D6.1·c · Three thumbnails", text: "The same three small posters, empty again. The parts, the same on each:\nThe boat: a black triangle, 120 wide and 90 high\nThe title: a bar 238 wide and 60 high, #1F1F1F\nWhen and where: a bar 160 wide and 28 high, #8F8F8F\nDetails: a bar 238 wide and 16 high, #D9D9D9\n\nKeep a margin of 16 all round. Place the boat high on poster 1, low on poster 2, and in a corner on poster 3. Then fit the three bars round it.\n\nPut a star by the best one, and finish the sentence: \"I'd use this one because…\"", note: "Only places change. The bars keep their order, title first, and they stay close together: they are one group." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three thumbnails\". It passes this unit's check." },
        { beginner: { text: "Poster 1: the boat is in the middle at the top. The three bars are squeezed together at the bottom.\nPoster 2: the bars are at the top and the boat is under them. There is a big gap in between.\nPoster 3: the boat is in the top right corner, the bars are at the bottom left. The rest is empty.\nStar on poster 3. \"I'd use this one because the boat looks as if it is getting away.\"", note: "The gaps between the bars aren't even, and poster 1 is what everybody would draw. But on the one with the star the boat is alone, so you see it first, and the reason is about the idea: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["The job: make one person stop.", "One sentence first. \"And also\" means two ideas.", "Focal point: size, contrast, space, difference.", "Picture or title goes first. Never both.", "Third stop: when and where.", "Seven things or fewer.", "Three thumbnails, three different places.", "Point, squint, two seconds.", "Wrong thing winning? Make IT quieter."] }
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
      good: "It is only a plan, so it will look bare and a bit clumsy. That is fine. Pass if you can point at the thing that comes first without thinking, and nothing else is fighting it. In \"Who wins?\", judge the clearest of the three. Ignore how the letters look: that is the next lesson.",
      ignore: IGNORE } });

  CR.spine();
})();

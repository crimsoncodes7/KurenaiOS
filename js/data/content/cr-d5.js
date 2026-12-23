/* Kurenai OS — data/content/cr-d5.js (AUTHORED)
   Creatives · Graphic design, Unit 5: Logos and marks. Three lessons (D5.1–D5.3) and the unit's
   project, WHOLE in this one file (loaded on first use), laid out as cr-d4.js. The block types are
   cr-w1.js's (KOS.crTopic). Every studio, name, mark and line of copy is original to KurenaiOS.
   A drawing made of █ and ▁ is a mark on a 480 by 480 square, sampled by program: 16 characters
   across, 10 rows down, empty edges trimmed, █ where more than half of the cell is mark (the two characters are one
   width in the notes' fallback font, and 16 by 10 of them come out close to square).
   480 is the drawing size on purpose: at 16 pixels one pixel is 30 of it, at 24 it is 20.
   Contrast ratios are the WCAG 2 formula, computed by program, as in cr-d4.js.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Cover composition", "Design 6"], ["Buttons and menus", "Design 7"], ["Export formats", "Design 8"]];

  /* ================= D5.1 · One idea, one shape ================= */
  C["creatives:D5.1"] = {
    pages: [
      { t: "A mark is a nickname", blocks: [
        { p: "A logo is how a person, a club or a business signs its name. It can be the name in letters, a small drawing, or both. This lesson is about the drawing, which designers call a mark or a symbol." },
        { p: "A mark doesn't have to explain anything. It has to be recognised, often when it is tiny:" },
        { list: ["The icon on a browser tab is usually drawn 16 by 16 pixels.", "A YouTube channel's picture is shown at 98 by 98.", "A rubber stamp or the end of a pen has hardly any room either."] },
        { pair: { before: "\"Our mark should show what we sell, where we are and that we care.\"", after: "\"Our mark should be easy to spot, and easy to spot again.\"", why: "The first is a job for a paragraph. A mark is closer to a nickname: short, and it sticks." } },
        { callout: { t: "This lesson's skill", body: "One idea in one simple shape, still clear at 16 pixels." } }
      ] },
      { t: "Find the one idea", blocks: [
        { steps: ["Write three words about the studio: what it does, or what it feels like.", "List ten THINGS you could draw for those words. Things, not feelings: \"kettle\", not \"cosy\".", "Cross out the ones that need explaining.", "Choose one. Draw it four ways, a minute each, as plainly as you can."] },
        { ex: { label: "Second Wind, a shop that mends old bicycles", text: "Three words: bicycles, mending, old\n\nThings: wheel, chain, spanner, oil can, bell, patch, saddle, basket, pump, tyre\n\nChosen: a wheel with one patch on it", note: "A patch means mending, and it sits on the wheel. The wind isn't in the drawing at all: the name already says it." } },
        { pair: { before: "A bicycle, a spanner, a gust of wind and the year the shop opened.", after: "A wheel with one patch.", why: "Four small things share the space, so each is a quarter of the size and none of them leads. One thing gets all of it." } },
        { callout: { t: "Two ideas can share one shape", body: "Night Loaf bakes at midnight. A round loaf seen from above is also a full moon. That is still one shape, so it works. A loaf beside a moon is two." } }
      ] },
      { t: "Fill it in", blocks: [
        { p: "A silhouette is a shape filled with solid black: the outside edge and nothing else. From far away, or very small, it is most of what people see." },
        { p: "The angle you choose decides the silhouette. Here is one cup, seen twice. The solid part is the cup. The thin lines are empty page." },
        { ex: { label: "From above", text: "▁▁▁▁████▁▁▁▁\n▁▁████████▁▁\n▁██████████▁\n████████████\n████████████\n▁██████████▁\n▁▁████████▁▁\n▁▁▁▁████▁▁▁▁", note: "A disc. It could be a coin, a plate or a full stop." } },
        { ex: { label: "From the side", text: "██████████▁▁▁▁\n████████████▁▁\n██████████▁███\n██████████▁▁██\n██████████▁▁██\n█████████████▁\n███████████▁▁▁\n██████████▁▁▁▁", note: "A cup. The handle and the hole inside it do nearly all the work." } },
        { p: "So before you add detail, fill the drawing in. If you can't tell what it is, change the angle or the thing. Lines inside it won't rescue it." }
      ] },
      { t: "What 16 pixels does to a drawing", blocks: [
        { p: "In this unit you draw every mark on a square 480 by 480. The sums come out neatly:" },
        { list: ["Shown at 48, one pixel is 10 of your drawing.", "Shown at 24, one pixel is 20.", "Shown at 16, one pixel is 30."] },
        { p: "A pixel is one dot of the screen, and it can only be one colour. A line thinner than a pixel can't be drawn thinner, so it is drawn PALER: black turns grey, and then it fades into the page." },
        { ex: { label: "A line on the 480 drawing, shown at 16", text: "Line 90 wide: 3 pixels\nLine 60 wide: 2 pixels\nLine 30 wide: 1 pixel\nLine 12 wide: 0.4 of a pixel, so it is a pale grey", note: "Divide by 30. A gap works the same way: a white gap 12 wide is a pale line that nearly closes up." } },
        { callout: { t: "This unit's rule: 60", body: "Every line and every gap is at least 60 wide on the 480 drawing. That is 2 pixels at 16, and 3 at 24." } },
        { p: "Phones and many laptops have finer screens, so small things look sharper there. A mark that works on an ordinary screen works on all of them." }
      ] },
      { t: "Thick lines, open gaps", blocks: [
        { p: "Each picture below is one row across the middle of a mark, 16 pixels wide. Each character is one pixel." },
        { ex: { label: "A row of books on a shelf", text: "█▁█▁█▁█▁█▁█▁█▁█▁  eight thin books\n████▁▁████▁▁████  three thick ones", note: "Eight lines of one pixel blur into a grey patch when you look at them from arm's length. Three thick books are still three books." } },
        { p: "The two things pull against each other. Make every line thicker and the gaps between them shrink. So when a mark fills up, don't make it finer. Take something out:" },
        { list: ["Eight books become three.", "A face keeps its eyes and loses its nose.", "A thin outline round everything goes."] },
        { pair: { before: "A lighthouse with a door, four windows, stripes, rocks and rays of light.", after: "A tall tapered block with one wide gap near the top, for the lamp.", why: "The drawing had about ten parts. The mark has two, and it can be a little bigger too." } },
        { callout: { t: "Count the pieces", body: "Aim for three or fewer. Count each separate solid part, and each hole. A cup with a hole in its handle is two." } }
      ] },
      { t: "Three quick tests", blocks: [
        { p: "Do them in this order, on a plain black version." },
        { steps: ["Squint. Blur your eyes at the big drawing. If the shape turns into a blob, it has too many parts.", "Shrink. Make copies 48, 24 and 16 wide, and look at them with the zoom at 100%.", "Remember. Show it to someone for five seconds, take it away and ask them to draw it. The thing they leave out is the thing it doesn't need."] },
        { p: "Two traps when you shrink a drawing:" },
        { list: ["Zooming out isn't the same as shrinking. Make a real copy, 16 wide, and look at it at 100%.", "In Figma, making a shape smaller keeps its outline as thick as before, unless you use the Scale tool. So build the mark from FILLED shapes, not outlines."] },
        { p: "A ring made of filled shapes is a black circle with a smaller white circle on top. It shrinks properly in any app." },
        { callout: { t: "Somebody may have had the idea first", body: "Simple shapes get used a lot. For practice that doesn't matter. Before a mark is used for a real business, search for others like it." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Studies a and c use the same page: 2160 wide and 1080 high, white. It has room for four marks, 480 by 480, side by side. Their left sides are at 48, 576, 1104 and 1632, and their tops are all at 96. The picture you add may be shown smaller here, so do your judging in the design app." },
        { ex: { label: "D5.1·a · Four thicknesses", text: "Noon Bread bakes one batch a day and opens at twelve. Its one idea: a clock with a single hand, pointing straight up.\n\nEach copy is a black circle, 480 wide, with a white circle on top of it and one black bar for the hand. The numbers are measured from the top left corner of that copy's own 480 square.\n\nCopy 1, thickness 12: white circle 456 wide, at 12 across and 12 down. Bar 12 wide, at 234 across.\nCopy 2, thickness 30: white circle 420 wide, at 30 and 30. Bar 30 wide, at 225 across.\nCopy 3, thickness 60: white circle 360 wide, at 60 and 60. Bar 60 wide, at 210 across.\nCopy 4, thickness 90: white circle 300 wide, at 90 and 90. Bar 90 wide, at 195 across.\nEvery bar is 115 high and starts 125 down.\n\nGroup each copy. Under it, put three smaller copies of the group: 48, 24 and 16 wide.", note: "Look at the ring, the hand, and the gap between the top of the hand and the ring. The number that helps one of them can hurt another." } },
        { ex: { label: "D5.1·b · Take away", text: "Page: 1080 by 1080, white. A puppet theatre asked for \"everything on it\". Build this at left 48, top 64. The numbers are measured from the mark's own top left corner. All white parts are #FFFFFF.\n\n1. A black square, 480 by 480\n2. The arch, in white: a circle 180 wide at 150 across and 180 down, and a rectangle 180 wide and 210 high at 150 across and 270 down\n3. A white line, 440 wide and 6 high, at 20 across and 20 down\n4. Five white lights, circles 18 wide, all 60 down, at 60, 145, 231, 316 and 402 across\n5. Two black curtain edges, 12 wide and 210 high, 270 down, at 165 and 303 across\n6. The puppet, in black: a circle 60 wide at 210 across and 300 down, and a rectangle 60 wide and 150 high at 210 across and 330 down\n7. Its two strings, black, 3 wide and 120 high, 180 down, at 225 and 252 across\n8. A white floor line, 480 wide and 6 high, at 0 across and 440 down\n\nPut a full copy at left 552, top 64. On that copy, delete parts until three or fewer are left. Each number above is one part, and the square is one of them. Under each of the two, put copies 48, 24 and 16 wide.", note: "Only delete. Don't move, resize or add anything. There is more than one good answer." } },
        { ex: { label: "D5.1·c · One cut", text: "Four black circles, each 480 wide, on the wide page. Choose ONE of these to draw for:\n\nHalf Past, who mend clocks\nLong Shelf, a second-hand bookshop\nCold Swim Club, who swim in the sea all year\nFirst Bite, a cooking class for beginners\n\nOn each circle make a different cut. A cut is one or two plain white shapes on top of the circle: a bar, a circle, a square or a triangle. Each is at least 60 wide, and so is any strip of black they leave.\n\nMark your favourite, and put copies of it 48, 24 and 16 wide underneath.", note: "Corners may come to a point: measure lines and gaps, not tips. The circle itself never changes." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"One cut\". It passes this unit's check." },
        { beginner: { text: "For Cold Swim Club.\nTry 1: one bar across the middle. It looks like a no-entry sign.\nTry 2: a small circle at the top. It looks like a bowling ball.\nTry 3: a triangle at the bottom. No idea what it is.\nTry 4, my favourite: two bars, 60 high, at 240 and 360 down. That leaves a strip of black 60 high under each one. A head going under the water, or maybe a sunset.\nAt 16 the lowest strip is only a short dash.", note: "Three of the four tries didn't work, and people may see a sunset. But the last one has three pieces, every bar and strip is 60, and at 16 pixels it is still a round thing sinking into stripes: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["A mark is recognised, not read.", "One idea. A thing, not a feeling.", "Two ideas only if they are the same shape.", "Fill it in: does the silhouette still say it?", "Draw on 480. At 16, one pixel is 30.", "Lines and gaps: 60 or more.", "Too full? Take something out.", "Squint, shrink, remember.", "Filled shapes, not outlines. Judge at 100%."] }
      ] }
    ],
    flashcards: [
      ["What is a logo's mark, or symbol?", "The small drawing that stands for the name. It is there to be recognised, not to explain."],
      ["What is a silhouette?", "A shape filled with solid black, so that only its outside edge is left."],
      ["What happens to a line that is thinner than one pixel?", "It is drawn paler, not thinner: black fades to grey."],
      ["A mark is drawn 480 wide and shown at 16. How wide is one pixel, measured on the drawing?", "30. (480 ÷ 16 = 30.)"],
      ["On a 480 drawing, what is the smallest line or gap that is 2 pixels wide at 16?", "60. (2 × 30.)"],
      ["A mark fills up and goes muddy when it is small. What do you change first?", "Take parts out. Finer lines only make it paler."],
      ["When can a mark hold two ideas at once?", "When both are the same single shape, such as a round loaf that is also a full moon."],
      ["What are the three quick tests for a mark?", "Squint at it, shrink it to 16 pixels, and ask someone to draw it from memory."],
      ["Why build a mark from filled shapes and not outlines?", "In some apps an outline keeps its thickness when the shape is made smaller, so the mark changes."]
    ]
  };
  CR.lesson({ id: "D5.1", unit: "D5", title: "One idea, one shape", min: 50, skill: "one idea in one simple shape that survives at 16 pixels",
    studies: [
      { id: "a", t: "Four thicknesses", min: 14, tool: "outside",
        give: "A clock with one hand, the mark of a bakery that opens at noon, worked out at four thicknesses. Every number is on the notes page \"Material for the studies\"", vary: "Only the THICKNESS of the lines, in " + FREE + ": 12, 30, 60 and 90, each with copies 48, 24 and 16 wide. Write under the one you would use why the others fail. Save the page as a picture and add it here" },
      { id: "b", t: "Take away", min: 16, tool: "outside",
        give: "A puppet theatre's mark with eight parts in it, all drawn for you by numbers on the notes page \"Material for the studies\"", vary: "Which PARTS stay, in " + FREE + ": delete until three or fewer are left and it still says one thing at 16 pixels. Save the before and the after in one picture and add it here" },
      { id: "c", t: "One cut", min: 18, tool: "outside",
        give: "Four plain black circles and four short briefs to choose from, on the notes page \"Material for the studies\"", vary: "The CUT: one or two white shapes that turn the circle into your studio's idea, in " + FREE + ". Make four different tries, mark the best and shrink it to 48, 24 and 16. Save the page as a picture and add it here" }
    ],
    check: { skill: "One simple shape that survives small", rows: ["In the version you chose, is it still clearly the same shape at 16 pixels?", "Is every line and every gap in it at least 60 wide on the 480 drawing?"],
      good: "It may look childish, and someone may see something you didn't mean. That is fine. Pass if the version you chose has three pieces or fewer and you can still tell what shape it is at 16 pixels. Tips and corners don't count for the 60. Ignore the tries you didn't choose, how clever the idea is, and the name: that is the next lesson.",
      ignore: IGNORE } });

  /* ================= D5.2 · The name beside the mark ================= */
  C["creatives:D5.2"] = {
    pages: [
      { t: "Three ways to sign", blocks: [
        { p: "Meet Low Arch, a puppet theatre that plays in railway arches. Its one idea is an arch, which is also a small stage:" },
        { ex: { label: "Low Arch, the mark", text: "████████████████\n████████████████\n████████████████\n████████████████\n██████▁▁▁▁██████\n█████▁▁▁▁▁▁█████\n█████▁▁▁▁▁▁█████\n█████▁▁▁▁▁▁█████\n█████▁▁▁▁▁▁█████\n█████▁▁▁▁▁▁█████", note: "A solid square with one opening. The opening is where the show happens." } },
        { p: "Most people won't know what an arch stands for until they have seen the name beside it a few times. So a studio usually needs more than the mark:" },
        { list: ["Wordmark: the name itself, set in well-chosen letters.", "Monogram: one, two or three initials, used like a mark. LA, for example.", "Lockup: the mark and the name together, in a fixed arrangement."] },
        { pair: { before: "\"I'll put the mark and the name wherever they fit on each page.\"", after: "\"The name always sits here, this big, this far from the mark.\"", why: "Locked up means it never changes. That is what lets people learn it." } },
        { callout: { t: "This lesson's skill", body: "A mark and a name that read as one thing, lined up by eye." } }
      ] },
      { t: "Which one do you need?", blocks: [
        { list: ["A short, unusual name: a wordmark may be all you need.", "A long name: a lockup for signs and posters, and the mark alone for small places.", "A long name and no idea for a mark: a monogram."] },
        { p: "A monogram is a mark too, so it takes the same tests: three pieces or fewer, lines and gaps of 60, clear at 16 pixels." },
        { pair: { before: "The Pond Street Community Darkroom, all of it, inside a small round picture.", after: "The mark alone in the round picture, with the full name written beside it by the app.", why: "Most apps print the account's name next to the picture anyway. The picture only has to be spotted." } },
        { callout: { t: "New studio? Start with the lockup", body: "The mark can go out alone once people have met it with its name." } }
      ] },
      { t: "A voice for the name", blocks: [
        { p: "Design 2 chose a heading face from three mood words. A name works the same way, but there are only a few letters, so every one of them shows." },
        { list: ["One typeface, one weight. A name isn't a page.", "Match the mark. A chunky mark wants bold letters; next to it, thin ones look like a caption.", "Read it cold. In many plain typefaces a capital I and a small l look nearly the same.", "Capitals or not? Capitals make an even block. Small letters give the word more of a shape."] },
        { pair: { before: "A solid black square beside \"Low Arch\" in a hairline script.", after: "The same square beside \"Low Arch\" in a bold, plain face.", why: "The first two look like strangers: one is all weight and the other has none." } },
        { p: "Then kern it, as in Design 2. There are no other words to hide behind. In Low Arch, look at the L and the o first: the L is open on its right side, so the o can seem to drift away." },
        { callout: { t: "You don't have to draw letters", body: "A good typeface, kerned with care, is a real wordmark." } }
      ] },
      { t: "How big, how far apart", blocks: [
        { p: "Start from the mark and use simple fractions. For a mark 160 high:" },
        { list: ["The capitals are half as high as the mark: 80.", "The gap between the mark and the name is a quarter: 40."] },
        { p: "A type size isn't the height of a capital letter. Capitals are about seven tenths of it, and it varies: at size 100 they are 72 high in Arial and 66 in Times New Roman." },
        { p: "So don't work it out. Draw a box 80 high, put a capital L beside it, and change the type size until the two match. In Figma that is usually between 110 and 120. Another app may count type sizes in a different unit, so trust the box, not the number." },
        { ex: { label: "Mark, gap, name", text: "████▁▁▁▁▁▁████████  too far\n████████████  no gap\n████▁████████  one quarter", note: "Too far, and they are two things. No gap, and the mark turns into a letter. At a quarter of the mark's height they are a pair." } },
        { p: "It is the rule from Design 1 again: close means related." }
      ] },
      { t: "Numbers first, then your eye", blocks: [
        { p: "Your app can centre things exactly, and exact can still look wrong. The app measures the box. Your eye weighs the shape inside it." },
        { list: ["A circle 160 wide has only 79% of the area of a square 160 wide, so beside a square it looks smaller. Make it a little bigger: try 170, then look.", "A triangle pointing up has its weight low down. In one 160 high, the balance point is 107 from the top, not 80.", "Round letters are made this way on purpose. In Arial at size 1000 the H is 716 high and the O is 740."] },
        { steps: ["Line things up by numbers first.", "Look at the whole thing small, or from across the room.", "If something looks too high, too low or too small, nudge it a few pixels.", "Turn it upside down and look again. Keep what looks right."] },
        { pair: { before: "\"It's centred. The app says so.\"", after: "\"It's 12 pixels lower than centred, and now it looks level.\"", why: "Nobody will measure your logo. Everybody will look at it." } },
        { callout: { t: "Sometimes the answer is nothing", body: "If it already looks right, stop. A nudge isn't a rule." } }
      ] },
      { t: "Room to breathe", blocks: [
        { p: "Clear space is an empty border that always goes with the logo. No words, pictures or page edges come inside it. Most companies' logo rules ask for one." },
        { p: "Measure it with something from the logo, not in pixels. Then it grows and shrinks with the logo. A simple choice is the height of a capital letter, on all four sides." },
        { ex: { label: "The Low Arch lockup, 160 high", text: "Inside the logo, between mark and name: 40\nOutside it, on every side: 80, the height of its L", note: "Outside is twice inside, so the two parts hold together and everything else stays away. It is the same idea as the gaps in Design 3." } },
        { pair: { before: "The logo pushed into the corner, with the web address touching the last letter.", after: "The logo with one capital's height of empty page all round it.", why: "It isn't bigger, but it is easier to see." } },
        { p: "There are two common arrangements. Side by side suits wide places: a sign, the top of a page. Stacked, with the mark above the name, suits square ones. Decide both now, so that nobody has to improvise later." },
        { p: "A stack needs smaller letters, or the name sticks out a long way on both sides. Start with capitals about a quarter as high as the mark." }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "All three studies use Low Arch, in black, #000000, on white. Its mark at 160: a black square 160 wide, with a white circle 60 wide at 50 across and 60 down, and a white rectangle 60 wide and 70 high at 50 across and 90 down, measured from the square's top left corner." },
        { ex: { label: "D5.2·a · Level by eye", text: "Page: 1080 by 1080, white. Three marks, each 160 wide and 160 high, all at left 64:\nTop 100: the Low Arch mark\nTop 460: a plain black circle\nTop 820: a plain black triangle, pointing up\n\nBeside each one, the name Low Arch in one plain bold typeface, with capitals 80 high. The L starts at left 264.\n\nStart by numbers: the tops of the capitals at 140, 500 and 860. That is the exact middle of each mark.\n\nNow move each NAME up or down until it looks level with its mark. Write beside it how far you went, for example \"10 down\" or \"0\".", note: "Up and down only. Zero is a real answer. If your app won't show the top of the letters, draw a pale box 80 high at 140, 500 and 860 and stand each name in it." } },
        { ex: { label: "D5.2·b · Three voices", text: "Page: 1080 by 1080, white. The Low Arch mark three times, 160 wide, at left 64 and tops 100, 460 and 820. The name beside each one, the L at left 264, capitals 80 high, level with the mark by eye.\n\nThe brief, in three words: handmade, spooky, friendly.\n\nName 1: a plain sans-serif, bold\nName 2: a serif, bold\nName 3: your own pick, anything you can still read at a glance\n\nKern all three. Under each, write in one word how it sounds. Mark the one you would choose.", note: "The mark, the gap and the height stay the same. Only the typeface changes, so the difference you see is the typeface." } },
        { ex: { label: "D5.2·c · Two places", text: "Page: 1080 by 1080, white. Two empty boxes with a thin grey line round them:\nA shop sign: 952 wide, 320 high, at left 64, top 64\nA square window: 568 by 568, at left 64, top 448\n\nIn the sign, side by side: mark 160 wide, gap 40, capitals 80 high. Clear space at least 80.\nIn the window, stacked: mark 240 wide, gap 40, capitals 56 high. Clear space at least 56.\n\nThe mark at 240: a square 240 wide, a circle 90 wide at 75 across and 90 down, and a rectangle 90 wide and 105 high at 75 across and 135 down.", note: "Use the typeface you chose in study b, or any bold one. If a wide typeface won't fit, make the whole lockup smaller, all at once: group it and pull a corner. In Figma use the Scale tool, which shrinks the letters too." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three voices\". It passes this unit's check." },
        { beginner: { text: "Name 1, plain and bold: \"modern\".\nName 2, a bold serif: \"old\".\nName 3, a wobbly hand-cut face: \"ghosty\". This is my choice.\nIn name 3 the gap between the two words is too big, and the A and the r nearly touch.\nThe mark and the names are in the same place every time.", note: "The spacing in the chosen name needs another look, and the face is an obvious pick. But it is as heavy as the mark, it sits close to it and it looks level, so you read one logo and not two things: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Wordmark: the name. Monogram: initials. Lockup: mark and name, fixed.", "One typeface, one weight, as heavy as the mark.", "Side by side: capitals half the mark's height, gap a quarter.", "Numbers first, then nudge by eye.", "Circles look small. Triangles sit low.", "Clear space: one capital's height, all round.", "Inside gap smaller than outside space.", "Stacked: smaller capitals, about a quarter of the mark's height."] }
      ] }
    ],
    flashcards: [
      ["What is a wordmark?", "A logo made of the name itself, set in well-chosen letters."],
      ["What is a lockup?", "The mark and the name in a fixed arrangement that never changes."],
      ["When is a monogram useful?", "When the name is long and there is no idea for a mark: one to three initials do the mark's job."],
      ["What should the weight of a logo's letters match?", "The weight of the mark. Thin letters beside a chunky mark look like a caption."],
      ["In a lockup, how can you tell that the gap between mark and name is too big?", "They read as two separate things, not one. About a quarter of the mark's height is a good start."],
      ["The app has centred a shape exactly. Why might you still move it?", "The app measures the box, but the eye weighs the shape. A triangle, for example, has its weight low down."],
      ["Why does a circle look smaller than a square of the same width?", "It covers less area, about 79% of the square's, so it needs to be drawn a little bigger."],
      ["What is a logo's clear space?", "An empty border that always goes with it, where no words, pictures or page edges may come."],
      ["Why measure clear space with a part of the logo, not in pixels?", "It then grows and shrinks with the logo. One capital's height is a simple choice."]
    ]
  };
  CR.lesson({ id: "D5.2", unit: "D5", title: "The name beside the mark", min: 45, skill: "a mark and a name that read as one thing",
    studies: [
      { id: "a", t: "Level by eye", min: 12, tool: "outside",
        give: "Three marks, a square one, a round one and a triangle, each with the same name beside it, placed by numbers on the notes page \"Material for the studies\"", vary: "How HIGH each name sits, in " + FREE + ": nudge it up or down until it looks level with its mark, and write down how far. Save the page as a picture and add it here" },
      { id: "b", t: "Three voices", min: 16, tool: "outside",
        give: "The Low Arch lockup three times, with its mark, sizes and gap worked out, and a brief in three words. It is all on the notes page \"Material for the studies\"", vary: "Only the TYPEFACE of the name, in " + FREE + ": a sans-serif, a serif and your own pick, each one kerned. Mark the one that suits the brief, save the page as a picture and add it here" },
      { id: "c", t: "Two places", min: 16, tool: "outside",
        give: "A wide shop sign and a square window, with the Low Arch mark, its sizes and its clear space worked out for both. The numbers are on the notes page \"Material for the studies\"", vary: "The ARRANGEMENT, in " + FREE + ": side by side in the sign, stacked in the window, each one lined up by eye with its clear space empty. Save both in one picture and add it here" }
    ],
    check: { skill: "The mark and the name read as one thing", rows: ["At a glance, is it one logo, and not a drawing with some words near it?", "Does it look level, or centred, to your eye?"],
      good: "The typeface may be an ordinary one, and one gap between letters may still be off. That is fine. Pass if the mark and the name clearly belong together, about as heavy as each other, and nothing looks as if it is slipping up, down or sideways. In \"Three voices\", check the one you chose. In the other two studies, check them all. Ignore colour and dark backgrounds: that is the next lesson.",
      ignore: IGNORE } });

  /* ================= D5.3 · One mark, every situation ================= */
  C["creatives:D5.3"] = {
    pages: [
      { t: "Black first", blocks: [
        { p: "A logo doesn't choose where it goes. It ends up on a rubber stamp, a receipt, a black and white print and the side of a van. So it has to work in one solid colour before it works in any others." },
        { p: "One colour means one: solid, or not there at all." },
        { list: ["No greys and no see-through parts.", "No gradients, where one colour melts into another.", "No shadows and no glow."] },
        { pair: { before: "Two overlapping circles, one red and one blue, with purple where they meet.", after: "Two solid circles with a gap of 60 between them.", why: "In one colour the first becomes a single blob, because only the colours kept its parts apart. A gap needs no colour." } },
        { p: "You have been working this way since lesson 1, which is why the marks were black. Colour comes at the very end of this lesson." },
        { callout: { t: "This lesson's skill", body: "One logo that is easy to see wherever you put it, without being redrawn or rescued." } }
      ] },
      { t: "Turned round, on dark", blocks: [
        { p: "On a dark background the logo is reversed: the solid parts turn white, and the shapes stay exactly the same." },
        { p: "Holes are where this goes wrong. The arch in the Low Arch mark looks like a hole, but you made it by laying white shapes on top. It is painted, not open." },
        { ex: { label: "The arch, on three backgrounds", text: "On white: the square is black, the arch is white. Fine.\nOn dark: the square is white, so a white arch disappears.\nOn orange: the square is black, and the arch is still white, not orange.", note: "A hole should show whatever is behind it." } },
        { p: "Two ways to put it right:" },
        { list: ["Repaint: give the shapes in the hole the background's colour. This works in any app, on any plain colour.", "Cut: join the shapes so that the hole is real. In Figma this is called Subtract. After that, one logo works on every background."] },
        { callout: { t: "White looks bigger", body: "A white shape on black tends to look slightly larger than the same black shape on white. It is a known trick of the eye. If the white logo looks heavy beside the black one, that is why, and you can leave it." } }
      ] },
      { t: "Black or white?", blocks: [
        { p: "Make the two versions once, then choose between them by contrast. A logo is a shape, so aim for the number that icons need in Design 4: 3 : 1 or more." },
        { ex: { label: "A logo on three backgrounds", text: "Yellow: use black\n#000000 on #F2C84B is 13.14 : 1\n#FFFFFF on #F2C84B is 1.60 : 1\n\nNavy: use white\n#000000 on #1B4F9C is 2.65 : 1\n#FFFFFF on #1B4F9C is 7.94 : 1\n\nMid grey: either will do\n#000000 on #777777 is 4.69 : 1\n#FFFFFF on #777777 is 4.48 : 1", note: "On every plain colour at least one of the two passes. You never need a third version just to be seen." } },
        { p: "WCAG, the guidelines from Design 4, lets logos off: they have no contrast rule to pass. That isn't a reason to skip it. A logo that can't be seen isn't signing anything." },
        { pair: { before: "A white logo on yellow, with a thin black outline to help it show.", after: "The black logo on yellow.", why: "The outline closes up the gaps and changes the shape. The right version needs no help." } }
      ] },
      { t: "On a photo", blocks: [
        { p: "A photo is light in one place and dark in another, so half of the logo may vanish. Try these in order:" },
        { steps: ["Find a calm part of the photo, one even tone, big enough for the logo AND its clear space. Use black or white on it.", "No calm part? Put the logo on a plate: a plain solid shape, at least as big as the logo with its clear space.", "Still a fight? Put the logo beside the photo, not on it."] },
        { pair: { before: "A white logo across a crowd, with a soft black shadow behind each letter.", after: "The black logo on a solid white plate in the bottom corner.", why: "The shadow is a grey smear that a stamp or a one-colour print can't copy. The plate brings its own background with it." } },
        { callout: { t: "Never rescue the logo", body: "No outline, shadow, glow, stretching or tilting. If it doesn't show, change what is behind it, or change the version." } }
      ] },
      { t: "How small can it go?", blocks: [
        { p: "The name gives up long before the mark does. In the Low Arch lockup the capitals are half as high as the mark:" },
        { list: ["Lockup 40 high: capitals 20.", "Lockup 24 high: capitals 12.", "Lockup 16 high: capitals 8.", "Lockup 12 high: capitals 6."] },
        { p: "Don't guess the limit. Make the copies and look. When you find the last size that works, set the limit ONE STEP BIGGER, because other people's eyes and screens won't be as kind as yours." },
        { ex: { label: "A limit, written down", text: "Mark and name: never less than 24 high.\nSmaller than that: the mark alone.\nMark alone: never less than 16 high.", note: "An example, not Low Arch's answer. You will find that yourself in study b." } },
        { h: "Round pictures" },
        { p: "Many apps cut your picture into a circle, and a square mark loses its corners. The biggest square that fits inside a circle is about 70% of the circle's width. In a picture 98 wide that is 69. Go a bit smaller still, so that the corners don't touch." }
      ] },
      { t: "Colour comes last", blocks: [
        { p: "Now the logo works without colour, one colour can make it feel like somebody's. One is enough for a first brand." },
        { p: "Design 4 warned you off the middle for backgrounds. For a mark, the middle is useful: a colour that is neither light nor dark can show on white AND on near-black." },
        { ex: { label: "Four colours, each on white and on near-black", text: "Orange, lost on white\n#F28C28 on #FFFFFF is 2.45 : 1\n#F28C28 on #1F1F1F is 6.72 : 1\n\nNavy, lost on near-black\n#1B4F9C on #FFFFFF is 7.94 : 1\n#1B4F9C on #1F1F1F is 2.08 : 1\n\nMid green, good on both\n#2F8F5B on #FFFFFF is 4.04 : 1\n#2F8F5B on #1F1F1F is 4.08 : 1\n\nMid violet, good on both\n#8A6FC2 on #FFFFFF is 4.09 : 1\n#8A6FC2 on #1F1F1F is 4.03 : 1", note: "Aim for 3 : 1 on both. If a colour you love fails on one of them, make it lighter or darker and keep its hue." } },
        { list: ["Colour the mark. Keep the name black on white, and white on dark.", "Choose the hue for the studio, as in Design 4: words for the mood first.", "Write down the code. \"Green\" isn't a colour until it has one."] },
        { callout: { t: "Keep the black and white versions", body: "The coloured one is for quiet backgrounds. On any other colour or on a photo, go back to plain black or white." } }
      ] },
      { t: "A usage sheet on one page", blocks: [
        { p: "A usage sheet tells somebody else, or you in six months, how to use the logo. Big companies have whole books of this. A small studio needs one page." },
        { ex: { label: "Low Arch, on one page", text: "1. The logo, side by side and stacked.\n2. One colour: all black, and all white on a dark box.\n3. Clear space: the height of the L, all round.\n4. Smallest size: one number for the logo, one for the mark alone.\n5. The colour: its code, and its contrast on white and on near-black.\n6. Two don'ts: don't add a shadow, don't stretch it.", note: "Six boxes, about thirty words and one logo drawn several times. Put the boxes on a grid from Design 3 and it is nearly laid out." } },
        { p: "Show, then tell. A picture of the clear space needs four words beside it. Without the picture it needs four sentences." },
        { callout: { t: "Only write rules you mean", body: "Six rules get read. Twenty don't." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "All three studies use the Low Arch mark, and studies b and c use the lockup you made in lesson 2. If you don't have it, the sizes are on lesson 2's material page." },
        { ex: { label: "D5.3·a · Six backgrounds", text: "Page: 1080 by 1080. Six boxes, each 360 wide and 540 high, in two rows of three. The mark goes in the middle of each: 160 wide, 100 in from the box's left side and 190 down.\n\nBox 1: #FFFFFF. Black is 21 : 1.\nBox 2: #1F1F1F. Black is 1.27 : 1, white is 16.48 : 1.\nBox 3: #F28C28. Black is 8.56 : 1, white is 2.45 : 1.\nBox 4: #1F4E5F. Black is 2.31 : 1, white is 9.08 : 1.\nBox 5: #C93A3A. Black is 4.15 : 1, white is 5.06 : 1.\nBox 6 stands in for a photo: four strips across it, each 135 high. From the top: #777777, #FFFFFF, #1F1F1F and #777777.\n\nFor each box choose one version: all black, #000000, or all white, #FFFFFF, or black on a white plate 320 by 320, 20 in and 110 down.\nThe arch must show what is behind the mark.", note: "The mark is the same size, in the same place, six times. Nothing is added to it: no outlines and no shadows." } },
        { ex: { label: "D5.3·b · How small?", text: "Page: 1080 by 1080, white. The side by side lockup in black, six times, all at left 64. Group the mark and the name, and shrink the whole group each time. In Figma use the Scale tool, which shrinks the letters too.\n\n160 high, top 64: capitals 80\n80 high, top 256: capitals 40\n40 high, top 368: capitals 20\n24 high, top 440: capitals 12\n16 high, top 496: capitals 8\n12 high, top 544: capitals 6\n\nIn a row at top 700, the mark alone: 48, 32, 24, 16 and 12 high.\n\nLook at the page at 100%, an arm's length away. Find the last lockup you can read easily, and the last mark you can recognise. Take one step up from each. Write the two limits at the bottom of the page.", note: "Ask somebody who doesn't know the name to read the small ones to you. You already know what it says." } },
        { ex: { label: "D5.3·c · Colour, last", text: "Page: 1080 by 1080, in two halves, each 540 wide: white, #FFFFFF, on the left and near-black, #1F1F1F, on the right.\nThe stacked lockup in the middle of each half: mark 240 wide, gap 40, capitals 56 high.\nThe name is black on the left and white on the right. The arch takes the background's colour.\n\nChoose ONE brief, and one colour for the mark, the same code in both halves:\nLow Arch does ghost stories for grown-ups\nLow Arch does shows for under-fives\nLow Arch does old sea stories, by the harbour\n\nThe colour must reach 3 : 1 or more on both halves. Write the brief, the code and the two numbers under the logos.", note: "One code, used twice. If it passes on one half only, move its lightness a little towards the middle and check again." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Six backgrounds\". It passes this unit's check." },
        { beginner: { text: "Box 1, white: all black.\nBox 2, near-black: all white, and the arch is near-black.\nBox 3, orange: all black, with an orange arch.\nBox 4, dark blue-green: all white.\nBox 5, red: all black.\nBox 6, the strips: black on a white plate. The plate isn't quite in the middle.", note: "White would be a bit stronger than black on the red, and the plate has slipped to one side. But every mark reaches 3\u00a0:\u00a01, every arch shows its background, and nothing was added to rescue anything: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One solid colour first. Colour comes last.", "Reversed: the solid parts turn white, the shapes don't change.", "A hole shows what is behind it. Repaint it, or cut it.", "Choose black or white by contrast: 3 : 1 or more.", "On a photo: a calm part, then a plate, then beside it.", "Never an outline, shadow, glow, stretch or tilt.", "Smallest size: the last one that works, plus one step.", "In a circle, a square mark is under 70% of the width.", "One brand colour, 3 : 1 on white and on near-black."] }
      ] }
    ],
    flashcards: [
      ["Why should a logo work in one solid colour before you add any others?", "It will be stamped, engraved or printed in one colour, and there only its shapes are left to tell it apart."],
      ["What is a reversed logo?", "The version for dark backgrounds: the solid parts turn white and the shapes stay the same."],
      ["A logo's hole was made by laying a white shape on top. What goes wrong on an orange page?", "The hole stays white. It should show orange, so repaint it or cut a real hole."],
      ["Your logo has to go on a busy photo with no calm area. What do you do?", "Put it on a plate, a plain solid shape as big as the logo and its clear space, or put it beside the photo."],
      ["Why not add an outline or a shadow to a logo that doesn't show up?", "It changes the shape and closes the gaps. Change the version or the background."],
      ["As a lockup gets smaller, which part becomes useless first?", "The name. Below its smallest size, use the mark alone."],
      ["How do you set a logo's smallest size?", "Make smaller and smaller copies, find the last one that still works, then go one step bigger."],
      ["A square mark goes in a picture that is cropped to a circle. How wide can it be?", "Up to about 70% of the circle's width. Any wider and its corners are cut off."],
      ["Which colours can show on both a white and a near-black background?", "Ones of middle lightness, that reach 3 : 1 on each."]
    ]
  };
  CR.lesson({ id: "D5.3", unit: "D5", title: "One mark, every situation", min: 45, skill: "one logo that is easy to see everywhere, with nothing added",
    studies: [
      { id: "a", t: "Six backgrounds", min: 14, tool: "outside",
        give: "The Low Arch mark, one size, on six backgrounds with their contrasts worked out. The codes are on the notes page \"Material for the studies\"", vary: "Which VERSION goes on each background, in " + FREE + ": all black, all white, or black on a white plate. Save the page as a picture and add it here" },
      { id: "b", t: "How small?", min: 12, tool: "outside",
        give: "The Low Arch lockup and its mark in black on white, with every size and position on the notes page \"Material for the studies\"", vary: "Only the SIZE, in " + FREE + ": find the last size where the name reads and the last where the mark does, and write down two limits, one step bigger than each. Save the page as a picture and add it here" },
      { id: "c", t: "Colour, last", min: 16, tool: "outside",
        give: "The stacked lockup on white and on near-black, finished except for its colour, and three briefs to choose from on the notes page \"Material for the studies\"", vary: "ONE colour code for the mark, in " + FREE + ", the same in both halves, 3 : 1 or more on each. Write the code and the two numbers under it, save the page as a picture and add it here" }
    ],
    check: { skill: "It shows up everywhere, unchanged", rows: ["In every place you would really use it, is the logo easy to see?", "Is it the same drawing every time, with no outline, shadow or stretching to help it?"],
      good: "The colour may be a safe one, and something may sit a little off centre. That is fine. Pass if the logo reaches 3 : 1 on what is behind it, its holes show the background, and nothing was added to rescue it. In \"How small?\", judge only the sizes at or above your limits. Ignore how good the idea is, and how you will save the files.",
      ignore: IGNORE } });

  CR.unit("D5", { project: { t: "A mini brand for a studio you invent", after: "D5.3",
    brief: "Invent a studio: what it makes, who for, and a name of one to three words. Give it a logo in " + FREE + ": one mark with one idea, a lockup in two arrangements, black and white versions, and one colour, chosen last. Finish with one page, 1080 by 1080, that shows it in use. It is practice, so nobody else has to have heard of it. If you ever use it for real, search first for names and marks like it.",
    milestones: ["Three words for the studio, a list of ten things to draw, and four quick drawings of the best one", "The mark in black, 480 wide, with copies 48, 24 and 16 wide: three pieces or fewer, every line and gap at least 60", "The lockup, side by side and stacked, with its clear space, in black and in white on dark", "One page that shows it in use: a sign, a round profile picture, a coloured or photo background, and a small usage box with the colour code and the smallest sizes"] } });

  CR.spine();
})();

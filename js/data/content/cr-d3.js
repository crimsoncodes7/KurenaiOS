/* Kurenai OS — data/content/cr-d3.js (AUTHORED)
   Creatives · Graphic design, Unit 3: Grids and layout. Three lessons (D3.1–D3.3) and the unit's
   project, WHOLE in this one file (loaded on first use), laid out as cr-w4.js. The block types are
   cr-w1.js's (KOS.crTopic). Every example and every line of copy is original to KurenaiOS.
   A row of twelve blocks in an example is a 12-column page seen from the front: █ is a
   column the item fills, ▁ is an empty column (measured: these two are one width in the notes' fallback
   font, so rows line up; █ with ░, and ■ with □, are not). Every width here was computed by program:
   column = (page − 2 × margin − (columns − 1) × gutter) ÷ columns.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Colour", "Design 4"], ["Logos and marks", "Design 5"], ["Cover composition", "Design 6"]];

  /* ================= D3.1 · Columns, gutters and margins ================= */
  C["creatives:D3.1"] = {
    pages: [
      { t: "A grid is a decision you make once", blocks: [
        { p: "Placing every block by eye means a new decision every time. A grid makes the decision once, and every block after that obeys it." },
        { p: "In the pictures below, each row is one block on a page twelve columns wide. The solid bar is the columns the block fills. The thin line is the columns left empty." },
        { ex: { label: "Placed by eye", text: "▁████████▁▁▁  Title\n██████▁▁▁▁▁▁  Picture\n▁▁▁█████████  Text\n▁▁▁▁▁█████▁▁  Button", note: "Four blocks, four different left edges and four different right edges. These bars are rounded to whole columns; on the real page the sides fall in between them too. Nothing is wrong on its own, and the page still wobbles." } },
        { ex: { label: "Placed on a grid", text: "████████████  Title\n████████▁▁▁▁  Picture\n████████▁▁▁▁  Text\n████▁▁▁▁▁▁▁▁  Button", note: "One left edge. The blocks are still different widths, but now the widths look chosen." } },
        { callout: { t: "This lesson's skill", body: "Set up columns, gutters and margins, and keep every block to them." } }
      ] },
      { t: "The parts of a grid", blocks: [
        { ex: { label: "One page, four columns", text: "M ███ g ███ g ███ g ███ M", note: "M is a margin, one at each end. Each solid bar is one column. g is a gutter: four columns, three gutters." } },
        { list: ["Margin: the empty strip round the outside of the page.", "Column: an upright strip that holds things.", "Gutter: the empty gap between two columns.", "There is always one gutter fewer than there are columns."] },
        { p: "Blocks live in the columns. Margins and gutters stay empty, and that empty space is what keeps things apart." },
        { pair: { before: "Margins 24, gutters 40.", after: "Margins 60, gutters 40.", why: "When the outside is tighter than the inside, the blocks can seem to slide off the page. A margin wider than the gutter usually holds them together." } },
        { callout: { t: "A starting point", body: "On a square post 1080 pixels wide, try margins of 60 and gutters of 24. They aren't magic numbers. They are just safe ones to begin with." } }
      ] },
      { t: "The column sum", blocks: [
        { p: "You choose the page, the margin, the gutter and the number of columns. One sum gives you the column width." },
        { steps: ["Page width, take away BOTH margins.", "Take away the gutters: one fewer than the number of columns.", "Divide what is left by the number of columns."] },
        { ex: { label: "A square post: 1080 wide, margins 60, four columns, gutters 24", text: "1080 − 60 − 60 = 960\n960 − (3 × 24) = 888\n888 ÷ 4 = 222", note: "Each column is 222 pixels wide." } },
        { ex: { label: "An A5 page: 148 mm wide, margins 10 mm, four columns, gutters 4 mm", text: "148 − 10 − 10 = 128\n128 − (3 × 4) = 116\n116 ÷ 4 = 29", note: "The same sum works on paper. Each column is 29 mm wide." } },
        { pair: { before: "Five columns on the square post with gutters of 24: columns of 172.8.", after: "Five columns with gutters of 20: columns of 176.", why: "If the answer isn't a whole number, change the gutter or the margin a little. Whole numbers are easier to type and to check." } }
      ] },
      { t: "How many columns?", blocks: [
        { p: "Use the fewest that let you do what you need." },
        { list: ["Two: a picture beside some text.", "Three or four: a notice, a post, a small flyer.", "Six or twelve: a page with many blocks of different widths."] },
        { p: "Design 1 used twelve because twelve divides so many ways. It doesn't mean twelve things in a row. It means more places where a block may start and stop." },
        { pair: { before: "A title, a picture and one line of text on twelve columns.", after: "The same three things on four columns.", why: "With so few blocks, twelve columns give you more choices than you need. Four make the page almost lay itself out." } },
        { callout: { t: "Changing your mind", body: "If a block keeps wanting to sit between two columns, the number of columns may be wrong. Change the grid, then move everything to the new one. Don't make a special rule for one block." } }
      ] },
      { t: "Filling columns", blocks: [
        { p: "A block can fill one column or several. It starts where a column starts and stops where a column stops." },
        { ex: { label: "The square post's four columns, measured from the left of the page", text: "Column 1: from 60 to 282\nColumn 2: from 306 to 528\nColumn 3: from 552 to 774\nColumn 4: from 798 to 1020", note: "The page ends at 1080, so there are 60 empty pixels after column 4: the right margin." } },
        { p: "A block over several columns also covers the gutters between them:" },
        { list: ["One column: 222.", "Two columns: 222 + 24 + 222 = 468.", "Three columns: 714.", "All four: 960."] },
        { pair: { before: "A picture from 60 to 500.", after: "A picture from 60 to 528.", why: "500 is in the middle of nowhere. 528 is where column 2 stops, so anything else that ends there will line up with it." } },
        { callout: { t: "Never stop in a gutter", body: "If a block ends inside a gutter, it is too close to whatever comes next." } }
      ] },
      { t: "Setting one up in a free app", blocks: [
        { p: "Some apps can show a column grid for you: type in the number of columns, the margin and the gutter. If yours can't, or you can't find it, make your own. It takes two minutes." },
        { steps: ["Make a page 1080 by 1080.", "Draw one very pale rectangle, 222 wide and as tall as the page. Put its left side at 60.", "Copy it three times. Put the left sides at 306, 552 and 798.", "Send all four to the back and lock them, so that they don't move when you work on top.", "When you finish, hide or delete them before you save the picture."] },
        { p: "Most apps let you type a position and a width for the thing you have selected. Typing 306 is quicker than nudging, and exactly right." },
        { callout: { t: "The drill is simpler", body: "\"Snap to the grid\" has twelve columns that touch, with no gutters and no margins. There, a block is right when both of its sides sit on a line." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Copy from here when you start. Study a is a drill in the app and needs nothing." },
        { p: "When a study wants two or three copies in one picture, put the copies side by side on the screen and take a screenshot of them all." },
        { ex: { label: "D3.1·b · Boxes into columns", text: "Page: 1080 by 1080, with the four pale columns from the page before this one.\n\nFive plain grey boxes. Draw them exactly here first:\nTitle: left 75, width 730, top 60, height 150\nPicture: left 40, width 480, top 250, height 400\nText: left 545, width 430, top 250, height 200\nDate: left 590, width 260, top 480, height 80\nButton: left 610, width 300, top 580, height 70\n\nNow change only the LEFT and the WIDTH of each box. Leave every top and height alone.", note: "Type the box's name inside it. No other text and no colour." } },
        { ex: { label: "D3.1·c · One page, two margins", text: "Two copies of the same page, 1080 by 1080, four columns, gutters 24.\n\nCopy 1: margins 24. Columns 240 wide, starting at 24, 288, 552 and 816.\nCopy 2: margins 96. Columns 204 wide, starting at 96, 324, 552 and 780.\n\nThe words, in one plain typeface:\nMending Morning (size 88, bold, columns 1 to 4)\nBring something broken. Take it home working. (size 32, columns 1 to 3)\nSaturday, 10 till 1 (size 32, bold, columns 1 and 2)\nThe old library, upstairs (size 32, columns 3 and 4)\nLamps, zips, toasters and bikes. The tea is free. You don't need to book. (size 28, columns 1 and 2)", note: "Same words, same sizes, same columns by number. Choose the heights on copy 1, then use the same heights on copy 2. Only the margin changes, and the columns change with it." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Boxes into columns\". It passes this unit's check." },
        { beginner: { text: "Five grey boxes on four pale stripes.\nTitle fills all four columns. Picture fills columns 1 and 2.\nText and Date both fill columns 3 and 4.\nButton starts at column 3 like the others, but it stops about a third of the way into column 4.\nIt looks like a page of grey boxes and nothing else.", note: "The button's right side is lost in the middle of a column, and it is all very plain. But nine of the ten sides sit on a column edge, and the margins and gutters are empty: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Margin outside, gutter between, blocks in the columns.", "Column = (page − both margins − all gutters) ÷ number of columns.", "One gutter fewer than columns.", "Margin wider than gutter.", "Use the fewest columns that do the job.", "Start on a column's start. Stop on a column's stop.", "Not a whole number? Adjust the gutter or the margin.", "Type positions. Don't nudge."] }
      ] }
    ],
    flashcards: [
      ["On a layout grid, what is a gutter?", "The empty gap between two columns."],
      ["How many gutters does a four-column grid have?", "Three: always one fewer than the number of columns."],
      ["How do you work out a column's width?", "Page width, minus both margins, minus all the gutters, divided by the number of columns."],
      ["A page is 1080 wide with margins of 60, four columns and gutters of 24. How wide is one column?", "222. (1080 − 120 − 72 = 888, and 888 ÷ 4 = 222.)"],
      ["Which should usually be wider, the margin or the gutter?", "The margin. It holds the page together; a tight margin makes the blocks seem to slide off."],
      ["Where should a block on a grid start and stop?", "It starts where a column starts and stops where a column stops, never inside a gutter."],
      ["Columns are 222 wide with gutters of 24. How wide is a block that fills two of them?", "468: two columns plus the gutter between them (222 + 24 + 222)."],
      ["What do twelve columns give you, if not twelve things side by side?", "More places where a block may start and stop. A block can fill any number of them."]
    ]
  };
  CR.lesson({ id: "D3.1", unit: "D3", title: "Columns, gutters and margins", min: 40, skill: "a grid set up with columns, gutters and margins, and kept to",
    studies: [
      { id: "a", t: "Both sides on a line", min: 8, tool: "drill:grid",
        give: "Two pages of four blocks, each knocked off a twelve-column grid", vary: "The two SIDES of each block: move it, then widen or narrow it, until both sit on a column line" },
      { id: "b", t: "Boxes into columns", min: 14, tool: "outside",
        give: "A 1080 by 1080 page, four columns worked out for you (222 wide, starting at 60, 306, 552 and 798) and five grey boxes in the wrong places. Every number is on the notes page \"Material for the studies\"", vary: "Only the LEFT and the WIDTH of the five grey boxes, in " + FREE + ", until each fills whole columns. Then save the page as a picture and add it here" },
      { id: "c", t: "One page, two margins", min: 18, tool: "outside",
        give: "The words, sizes and columns for one notice about a mending morning, worked out twice. It is all on the notes page \"Material for the studies\"", vary: "The MARGIN only, in " + FREE + ": one copy at 24, one at 96, everything else the same. Save both side by side in one picture, and write under it which one you would pin up" }
    ],
    check: { skill: "Every block keeps to the grid", rows: ["Does nearly every block start and stop on a column edge?", "Are the gutters and margins (if your page has them) empty?"],
      good: "It will look plain, and one side may still be a little off. That is fine. Pass if you can point to the column edge that nearly every side sits on, and nothing leaks into a gutter or a margin. Ignore colour, and whether anyone would stop to look at it: those are later units.",
      ignore: IGNORE } });

  /* ================= D3.2 · Alignment and spanning ================= */
  C["creatives:D3.2"] = {
    pages: [
      { t: "Count the left edges", blocks: [
        { p: "A page can sit on a grid perfectly and still look messy. Twelve columns offer twelve places to start, and if you use most of them you are back where you began." },
        { ex: { label: "On the grid, and restless", text: "▁██████████▁  Title\n▁▁███████▁▁▁  Picture\n██████▁▁▁▁▁▁  Text\n▁▁▁▁███▁▁▁▁▁  Button", note: "Every side is on a column. But there are four left edges: columns 2, 3, 1 and 5." } },
        { ex: { label: "On the grid, and calm", text: "████████████  Title\n████████▁▁▁▁  Picture\n▁▁▁▁▁▁▁▁████  Text\n▁▁▁▁▁▁▁▁████  Button", note: "Two left edges: column 1 and column 9. The text and the button sit in the space beside the picture." } },
        { p: "Your eye reads a shared edge as a line, even though nobody drew it. Fewer lines, calmer page." },
        { callout: { t: "This lesson's skill", body: "Blocks fill whole columns, and they share two left edges, three at most." } }
      ] },
      { t: "Spanning: width says how important", blocks: [
        { p: "To span is to stretch over several columns. A wider block usually looks more important, so choose the span by the job." },
        { ex: { label: "Twelve columns, shared out", text: "████████████  12: the title, or one big picture\n████████▁▁▁▁  8 + 4: one leads, one supports\n██████▁▁▁▁▁▁  6 + 6: two equals\n████▁▁▁▁▁▁▁▁  4 + 4 + 4: three of a kind", note: "Each bar shows only the first block of the row. The widths in a full row always add up to 12." } },
        { p: "On a square post with margins of 60 and gutters of 24, one of twelve columns is 58 wide. The useful spans are:" },
        { list: ["3 columns: 222", "4 columns: 304", "6 columns: 468", "8 columns: 632", "9 columns: 714", "12 columns: 960"] },
        { p: "Check: 632 + 24 + 304 = 960. An 8 and a 4, with their gutter, fill the row exactly." }
      ] },
      { t: "Equal, or clearly not equal", blocks: [
        { p: "In Design 1 a small step in size looked like a mistake. Widths behave the same way." },
        { pair: { before: "A picture 482 wide beside text 454 wide.", after: "A picture 468 wide beside text 468 wide.", why: "The first pair is nearly equal, so it looks like a slip. If two things are equals, give them the same span." } },
        { pair: { before: "A photo of the band and the ticket price, 6 columns each.", after: "The photo 8 columns, the ticket price 4.", why: "They aren't equals. The picture brings people in and the price is one fact. Now the widths say so." } },
        { callout: { t: "Ask one question", body: "\"Are these two the same kind of thing?\" If yes, the same span. If no, make the difference plain." } }
      ] },
      { t: "Left, right or centre", blocks: [
        { p: "Text lined up on the left gives you a clean edge: every line starts in the same place. Centred text doesn't, because each line starts somewhere new." },
        { list: ["Left: use it for almost everything, and nearly always for more than two or three lines.", "Centred: a short title on its own, with other centred things around it.", "Right: a short label or a number that belongs to an edge on the right."] },
        { pair: { before: "A centred title, a left-aligned paragraph, a centred button.", after: "All three on the left edge of column 1.", why: "Mixing the two gives the eye two systems to follow. Choose one for the page." } },
        { callout: { t: "Line up the letters, not the box", body: "In some apps a text box has a little empty space inside it, so the letters start a few pixels in. If the letters look indented next to a picture, move the box out until the LETTERS meet the edge." } },
        { p: "A button is the other way round. Its shape is what the eye sees, so line up the shape and let its label sit inside." }
      ] },
      { t: "Breaking an edge on purpose", blocks: [
        { p: "One block that ignores the shared edge gets noticed. That is useful once." },
        { ex: { label: "One break", text: "████████████  Title\n███████▁▁▁▁▁  Text\n▁▁▁█████████  A line someone said\n███████▁▁▁▁▁  Text", note: "Three blocks agree on column 1, so the one that starts at column 4 looks deliberate." } },
        { ex: { label: "Too many breaks", text: "████████████  Title\n▁███████▁▁▁▁  Text\n▁▁▁█████████  A line someone said\n▁▁███████▁▁▁  Text", note: "Now nothing agrees, so nothing stands out." } },
        { list: ["Break it once on a page.", "Break it by a whole number of columns, two or more. One column looks like a slip.", "Break it for the thing you most want seen."] }
      ] },
      { t: "A page, put right", blocks: [
        { p: "A notice for a book swap, on twelve columns. The words and their sizes stay as they are. The blocks only move, or fill a different number of columns." },
        { ex: { label: "Before", text: "▁▁████████▁▁  Swap Shelf\n▁██████▁▁▁▁▁  Picture of the shelf\n▁▁▁▁▁▁▁████▁  Take one, leave one\n▁▁▁██████▁▁▁  Every lunchtime, by the library stairs\n▁▁▁▁████▁▁▁▁  Three rules for the shelf", note: "Five blocks, five left edges: 3, 2, 8, 4 and 5." } },
        { steps: ["Choose the main edge. Here it is column 1. The title and the picture go there.", "Give the picture 8 columns, because it leads.", "That leaves columns 9 to 12. The short lines go there, one above the other.", "The rules are long, so they go back to column 1, under the picture."] },
        { ex: { label: "After", text: "████████████  Swap Shelf\n████████▁▁▁▁  Picture of the shelf\n▁▁▁▁▁▁▁▁████  Take one, leave one\n▁▁▁▁▁▁▁▁████  Every lunchtime, by the library stairs\n████████▁▁▁▁  Three rules for the shelf", note: "Two left edges: 1 and 9. The rules are as wide as the picture above them, so they share a right edge too." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is a drill in the app. It tells you how many blocks are on the grid, and whether they share their left edges." },
        { ex: { label: "D3.2·b · Three splits", text: "Three copies of one page, 1080 by 1080, margins 60, twelve columns, gutters 24. One plain typeface. A flat grey box is the picture.\n\nThe same on every copy:\nNight Garden (size 96, bold): left 60, width 960, top 60\nPicture and text: top 240. The picture is 600 high.\n\nCopy 1, 6 + 6: picture left 60, width 468. Text left 552, width 468.\nCopy 2, 8 + 4: picture left 60, width 632. Text left 716, width 304.\nCopy 3, 4 + 8: picture left 60, width 304. Text left 388, width 632.\n\nThe text (size 28): The botanic garden stays open until eleven on Friday. Bring a torch with a red filter so that the moths stay calm. A guide leaves from the glasshouse every half hour. Children are welcome, and so are people who have never looked at a moth on purpose.", note: "Only the split changes. The words, the sizes and the heights stay the same." } },
        { ex: { label: "D3.2·c · Seven edges to three", text: "One page, 1080 by 1080, margins 60, twelve columns, gutters 24. Column 1 starts at 60. Each column after it starts 82 further on: 60, 142, 224, 306, 388, 470, 552, 634, 716, 798, 880, 962.\n\nThe seven blocks, and the columns they fill now:\nOpen Rehearsal (size 88, bold): columns 2 to 11\nThe school jazz band, with the mistakes left in (size 32): columns 3 to 10\nA picture, one flat grey box 380 high: columns 1 to 7\nThursday, 4.15 to 5.30 (size 32, bold): columns 8 to 12\nThe small hall (size 32): columns 9 to 12\nCome in, sit anywhere and leave when you like. We play one tune three times and argue about it in between. (size 28): columns 5 to 12\nBring a friend (size 28, inside a dark button 80 high): columns 6 to 8\n\nLeft edges now: 2, 3, 1, 8, 9, 5 and 6. Seven blocks, seven edges.", note: "Choose new columns for each block. Move things up or down only to stop them overlapping. Keep every word and every size." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Seven edges to three\". It passes this unit's check." },
        { beginner: { text: "Title: columns 1 to 12. Subtitle: columns 1 to 12.\nPicture: columns 1 to 7.\nThursday and The small hall: columns 8 to 12, beside the picture.\nThe paragraph: columns 1 to 7, under the picture.\nThe button: columns 10 to 12, at the bottom right.\nThere is a big hole under \"The small hall\".", note: "The button has gone off to an edge of its own, and there is a hole on the right. But every block fills whole columns, and seven left edges have become three (1, 8 and 10): a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["On the grid isn't enough. Share edges too.", "Two left edges, three at most.", "Wider = more important.", "Equals: the same span. Not equals: a plain difference.", "8 + 4 leads and supports. 6 + 6 is two equals. 4 + 4 + 4 is a set.", "Left-align anything longer than two or three lines.", "Line up the letters of text and the shape of a button.", "Break the edge once, by two columns or more."] }
      ] }
    ],
    flashcards: [
      ["In a grid layout, what does it mean for a block to span?", "It stretches over several columns, covering the gutters between them."],
      ["Every block is on the grid but the page still looks messy. What should you count?", "The different left edges. Aim for two, and three at most."],
      ["What does a wider span say about a block?", "Usually, that it is more important than the narrower blocks near it."],
      ["Two blocks on a page are the same kind of thing. How should their widths compare?", "Exactly the same. Nearly the same looks like a slip."],
      ["On twelve columns, which split suits one leading picture and some supporting text?", "8 + 4: the picture leads and the text supports."],
      ["Why does centred text look less tidy than left-aligned text when there are many lines?", "Each centred line starts in a new place, so there is no shared left edge."],
      ["A paragraph's letters look indented beside a picture on the same edge. What do you line up?", "The letters themselves, not the text box, which may have a little empty space inside it."],
      ["How do you break a shared edge so that it looks deliberate?", "Do it once, by two whole columns or more, for the thing you most want seen."]
    ]
  };
  CR.lesson({ id: "D3.2", unit: "D3", title: "Alignment and spanning", min: 45, skill: "blocks that span whole columns and share few left edges",
    studies: [
      { id: "a", t: "Two left edges", min: 8, tool: "drill:grid",
        give: "Two pages of four blocks, knocked off a twelve-column grid", vary: "Where each block STARTS: bring the four of them down to one or two shared left edges. Then widen or narrow each one until its other side is on a line" },
      { id: "b", t: "Three splits", min: 16, tool: "outside",
        give: "One notice about a night garden, with every word, size and position worked out. The numbers are on the notes page \"Material for the studies\"", vary: "Only how the twelve columns are SPLIT between the picture and the text, in " + FREE + ": 6 + 6, then 8 + 4, then 4 + 8. Save all three in one picture, and write under each what it makes you look at first" },
      { id: "c", t: "Seven edges to three", min: 20, tool: "outside",
        give: "A notice for an open rehearsal: seven blocks with seven different left edges. The words, the sizes and the columns are on the notes page \"Material for the studies\"", vary: "Which COLUMNS each block fills, in " + FREE + ", until there are three left edges or fewer. Keep every word and every size. Save it as a picture and add it here" }
    ],
    check: { skill: "Whole columns, few left edges", rows: ["Does every block fill whole columns?", "On any one page, are there three left edges or fewer?"],
      good: "There may be a hole somewhere, and it may feel stiff. That is fine. Pass if you can put a ruler down the page and find most blocks starting on it, with three left edges at most. Ignore how big the gaps are (that is the next lesson), and colour.",
      ignore: IGNORE } });

  /* ================= D3.3 · Rhythm: spacing on a scale ================= */
  C["creatives:D3.3"] = {
    pages: [
      { t: "The gaps are part of the design", blocks: [
        { p: "Columns settle left and right. This lesson settles up and down: the gaps between one thing and the next." },
        { ex: { label: "Every gap the same", text: "Soup of the day\nTomato and basil, with bread\nSandwich\nCheese and pickle\nCake\nWhatever Dad baked", note: "Six lines. Which ones belong together? You have to read them to find out." } },
        { ex: { label: "The same six lines, two different gaps", text: "Soup of the day\nTomato and basil, with bread\n \nSandwich\nCheese and pickle\n \nCake\nWhatever Dad baked", note: "A small gap inside a dish, a big gap between dishes. You can see three dishes before you read a word." } },
        { pair: { before: "Gaps of 13, 22, 17, 30 and 11, each one set by eye.", after: "Gaps of 8, 32, 8, 32 and 8.", why: "Five gaps in five sizes don't say anything clearly. Two sizes say one thing: these belong together, those don't." } },
        { callout: { t: "This lesson's skill", body: "Every gap comes from one short scale, and bigger gaps separate bigger parts." } }
      ] },
      { t: "A scale: four gaps and no others", blocks: [
        { p: "A spacing scale is a short list of gaps that you allow yourself. This is a good first one, and each step is double the last:" },
        { list: ["8: inside a group (a name and its line).", "16: between small things that belong together (a heading and its text).", "32: between groups.", "64: the margins, and round the most important thing."] },
        { p: "Doubling makes the steps easy to see. As with sizes and widths, a small difference looks like a mistake." },
        { pair: { before: "Gaps of 20, 24, 26 and 30 on one page.", after: "Gaps of 16 and 32.", why: "Nobody can see why 24 and 26 are different. Everyone can see that 32 is more than 16." } },
        { p: "Lessons 1 and 2 used margins of 60. From here they are 64, so that the margin is on the scale too. Gutters can join it: with margins of 64 and gutters of 32, a 1080 page has four columns of 214, or twelve of 50." },
        { callout: { t: "Other scales work too", body: "Many designers also use 24 and 48, and some start from 4 or 10. What matters is that the list is short and that you keep to it." } }
      ] },
      { t: "Inside, then between", blocks: [
        { p: "Design 1 said it in one line: the space between groups is bigger than the space inside them. A scale turns that into numbers." },
        { steps: ["Mark the groups. A group is a set of lines that would move together.", "Put the smallest gap inside each group: 8.", "Put a gap at least twice as big between the groups: 16 or 32.", "Put the biggest gap round the outside: 64."] },
        { ex: { label: "A contact card", text: "Noor Halabi\nViolin repairs\n \n07700 900 142\nThe yellow door, Mill Lane\n \nTuesday to Friday, 9 to 4", note: "On your page: 8 inside a group, 32 between groups. Who · how to find her · when: three groups, made by gaps alone." } },
        { p: "A heading belongs to the text BELOW it, so it needs less space under it than over it." },
        { pair: { before: "A heading with 24 above it and 24 below it.", after: "A heading with 32 above it and 16 below it.", why: "With equal gaps it floats between two paragraphs. Now it clearly starts the second one." } }
      ] },
      { t: "Rhythm: the same gap for the same reason", blocks: [
        { p: "When the same gap keeps coming back for the same reason, the page has a beat. The reader learns it in a second and stops noticing the layout." },
        { ex: { label: "A list with a beat", text: "Friday: pottery for beginners\nBring an apron\n \nSaturday: bread in one hour\nBring a tin\n \nSunday: mend a jumper\nBring the jumper", note: "On your page: 8, 32, 8, 32, 8. Once you have set the first event, the other two set themselves." } },
        { list: ["Same relation, same gap, every time.", "If one gap has to be different, ask what it is telling the reader.", "Use the scale across as well as down: the gap beside a small picture can be 16 too."] },
        { callout: { t: "The lines of a paragraph count too", body: "The smallest beat is the leading from Design 2. Text of size 16 with lines 24 apart has leading of 1.5, and text of size 28 with lines 40 apart has about 1.43. Both are comfortable, and 24 and 40 are multiples of 8." } }
      ] },
      { t: "Does it all fit?", blocks: [
        { p: "Gaps take up room. Add up the page before you start moving things." },
        { ex: { label: "A square post, 1080 high, margins 64", text: "Room for everything: 1080 − 64 − 64 = 952\n\nThe blocks: title 120, picture 400, text 200\n120 + 400 + 200 = 720\n\nLeft for gaps: 952 − 720 = 232\n\nTitle to picture 32, picture to text 32: that is 64\nLeft over: 232 − 64 = 168", note: "168 spare pixels, and nothing for them to do. That is good news." } },
        { p: "What do you do with the spare space?" },
        { pair: { before: "Share it out: gaps of 116 and 116.", after: "Keep the gaps at 32 and leave the 168 empty at the bottom.", why: "Stretched gaps leave three things floating apart. Kept gaps hold the group together, and the space below looks calm." } },
        { p: "Another good choice is to make the picture bigger: 568 high instead of 400 uses all of it." },
        { p: "Too little room? Cut words or make the picture smaller. Don't squeeze the gaps: they are what makes the page readable." }
      ] },
      { t: "Measuring a gap fairly", blocks: [
        { p: "A text box is a little taller than its letters, because leading adds some space above and below each line. So a gap measured between boxes looks slightly bigger than its number." },
        { list: ["Measure every gap the same way, always box to box or always letters to letters.", "Set the leading first, then the gaps.", "If a gap beside big text still looks too wide, go one step down your scale. Don't invent a number."] },
        { p: "A quick way to be exact in any app: draw a small square 32 by 32 and use it as a spacer. Slide it between two groups, bring the lower one up until it touches, then move the spacer to the next gap. Make another one 8 by 8." },
        { callout: { t: "Squint", body: "Blur your eyes. If you can still count the groups, the gaps are doing their work." } }
      ] },
      { t: "Material for the studies", blocks: [
        { ex: { label: "D3.3·a · Two gaps", text: "Page: 1080 by 1080, margins 64, everything on the left margin. One plain typeface, black on white.\n\nNine lines of text, in this order. Start with a gap of 24 between every line:\nMonday (size 40, bold)\nChess in the canteen (size 28)\nBoards provided (size 28)\nWednesday (size 40, bold)\nFilm club, room 12 (size 28)\nBring something to sit on (size 28)\nFriday (size 40, bold)\nStargazing on the field (size 28)\nOnly if it's clear (size 28)\n\nChoose TWO numbers from 8, 16, 32 and 64: one for the gaps inside a day, one for the gaps between days.\nThere are six gaps inside days and two between them.", note: "Same words, same sizes, same left edge. Only two numbers are yours." } },
        { ex: { label: "D3.3·b · Eight gaps", text: "Page: 1080 by 1080, margins 64. Everything starts on the left margin.\n\nFrom top to bottom, with each block's height and the gap under it NOW:\nThis Saturday (size 28): 40 high, then 13\nThe Lost Glove Fair (size 88, bold): 120 high, then 21\nFind yours, or take a stranger's (size 36): 48 high, then 37\nPicture, a flat grey box 952 wide: 352 high, then 22\nHow it works (size 36, bold): 48 high, then 19\nBring the glove you still have (size 28): 40 high, then 11\nLook along the tables for its twin (size 28): 40 high, then 17\nNo luck? Swap it for a prettier one (size 28): 40 high, then 28\nTown hall, 11 till 2, free (size 28, bold): 40 high\n\nThe page has 952 for everything. The nine blocks take 768, so your eight gaps may add up to 184 at the most.", note: "Change the eight gaps to 8, 16, 32 or 64. You will have to choose where the big ones go. If a text box comes out taller in your app and the page won't fit, make the picture shorter. Don't touch the scale." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Eight gaps\". It passes this unit's check." },
        { beginner: { text: "This Saturday, then 8\nThe Lost Glove Fair, then 16\nFind yours, or take a stranger's, then 32\nThe picture, then 32\nHow it works, then 16\nThe three rules, with 8 and 8 between them, then 16\nTown hall, 11 till 2, free\nThere is an empty strip at the bottom.", note: "The town hall line is a bit too close to the three rules: 16 where 32 would set it apart. But every gap is from the scale, they add up to 136, and the top, the picture and the rules are three clear groups: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Choose a short scale: 8, 16, 32, 64.", "8 inside, 16 for a heading and its text, 32 between groups, 64 outside.", "Between is at least twice inside.", "A heading: more space above it than below.", "Same relation, same gap.", "Add up the heights and the gaps before you start.", "Spare space stays in one place. Don't stretch the gaps.", "Too tight? Cut words, not gaps."] }
      ] }
    ],
    flashcards: [
      ["What is a spacing scale?", "A short list of gap sizes you allow yourself, such as 8, 16, 32 and 64, used for every gap."],
      ["Why does a spacing scale often double at each step?", "Each step is easy to see. Small differences between gaps look like mistakes."],
      ["Using the scale 8, 16, 32, 64, which gap might go inside a group and which between groups?", "8 inside and 32 between. The gap between should be at least twice the gap inside."],
      ["Should a heading have more space above it or below it?", "Above. It belongs to the text below it, so it sits closer to that."],
      ["What gives a list of events a visual rhythm?", "The same gap used for the same reason every time."],
      ["A layout has spare space left over. Why not share it out between all the gaps?", "Stretched gaps make the groups drift apart. Keep the gaps and leave the space in one place, or make the picture bigger."],
      ["A page is 1080 high with margins of 64. How much height is left for blocks and gaps?", "952: 1080 minus 64 at the top and 64 at the bottom."],
      ["A page is too full. What should you cut before you squeeze the gaps?", "Words, or the size of the picture. The gaps are what make the page readable."]
    ]
  };
  CR.lesson({ id: "D3.3", unit: "D3", title: "Rhythm: spacing on a scale", min: 30, skill: "gaps chosen from one short scale, with bigger gaps between bigger parts",
    studies: [
      { id: "a", t: "Two gaps", min: 12, tool: "outside",
        give: "Nine lines about three days' clubs, all spaced 24 apart so that no groups show. The words and sizes are on the notes page \"Material for the studies\"", vary: "Only TWO numbers, in " + FREE + ": the gap inside a day and the gap between days, both from 8, 16, 32 and 64. Save it as a picture and add it here" },
      { id: "b", t: "Eight gaps", min: 18, tool: "outside",
        give: "A finished notice for a lost glove fair whose eight gaps were done by eye: 13, 21, 37, 22, 19, 11, 17 and 28. The words, sizes and heights are on the notes page \"Material for the studies\"", vary: "Only the EIGHT GAPS, in " + FREE + ": change each one to 8, 16, 32 or 64, adding up to 184 at most. Write the eight numbers at the side, then save it as a picture and add it here" }
    ],
    check: { skill: "Gaps come from one short scale", rows: ["Is every gap one of the numbers on your scale?", "Squinting, can you count the groups?"],
      good: "One gap may still be a step too big or too small, and there may be an empty strip at the bottom. That is fine. Pass if every gap is a number from your scale and the groups show when you squint. Ignore colour, and how exciting it looks: those are later units.",
      ignore: IGNORE } });

  CR.unit("D3", { project: { t: "A programme on a grid", after: "D3.3",
    brief: "One square page (1080 by 1080) in " + FREE + ": the programme for a day of three or more events, real or made up. Black, white and one grey only. Every block fills whole columns, there are three left edges at most, and every gap comes from 8, 16, 32 and 64, the margins (64) and the gutters (16 or 32) too. Keep the file: in Design 4 you will colour it.",
    milestones: ["The words, in reading order, and three tiny layouts of them drawn as boxes (five minutes each)", "The grid, with one grey box for each block: the column sum written at the side, three left edges at most", "The words and the picture in their boxes, in three text sizes at most", "A spacing pass: every gap from the scale, saved as a second version"] } });

  CR.spine();
})();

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
        { ex: { label: "Placed by eye", text: "▁████████▁▁▁  Title\n██████▁▁▁▁▁▁  Picture\n▁▁▁█████████  Text\n▁▁▁▁▁█████▁▁  Button", note: "Four blocks, four different left edges and four different right edges. Nothing is wrong on its own, and the page still wobbles." } },
        { ex: { label: "Placed on a grid", text: "████████████  Title\n████████▁▁▁▁  Picture\n████████▁▁▁▁  Text\n████▁▁▁▁▁▁▁▁  Button", note: "One left edge. The blocks are still different widths, but now the widths look chosen." } },
        { callout: { t: "This lesson's skill", body: "Set up columns, gutters and margins, and keep every block to them." } }
      ] },
      { t: "The parts of a grid", blocks: [
        { ex: { label: "One page, four columns", text: "M ███ g ███ g ███ g ███ M", note: "M is a margin, one at each end. Each solid bar is one column. g is a gutter: four columns, three gutters." } },
        { list: ["Margin: the empty strip round the outside of the page.", "Column: an upright strip that holds things.", "Gutter: the empty gap between two columns.", "There is always one gutter fewer than there are columns."] },
        { p: "Blocks live in the columns. Margins and gutters stay empty, and that empty space is what keeps things apart." },
        { pair: { before: "Margins 24, gutters 40.", after: "Margins 60, gutters 24.", why: "When the outside is tighter than the inside, the blocks seem to slide off the page. A margin wider than the gutter holds them together." } },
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
        { p: "Twelve columns doesn't mean twelve things in a row. It means more places where a block may start and stop." },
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
        { ex: { label: "D3.1·b · Boxes into columns", text: "Page: 1080 by 1080, with the four pale columns from the page before this one.\n\nFive plain grey boxes. Draw them exactly here first:\nTitle: left 75, width 730, top 60, height 150\nPicture: left 40, width 480, top 250, height 400\nText: left 545, width 430, top 250, height 200\nDate: left 590, width 260, top 480, height 80\nButton: left 610, width 300, top 580, height 70\n\nNow change only the LEFT and the WIDTH of each box. Leave every top and height alone.", note: "Type the box's name inside it. No other text and no colour." } },
        { ex: { label: "D3.1·c · One page, two margins", text: "Two copies of the same page, 1080 by 1080, four columns, gutters 24.\n\nCopy 1: margins 24. Columns 240 wide, starting at 24, 288, 552 and 816.\nCopy 2: margins 96. Columns 204 wide, starting at 96, 324, 552 and 780.\n\nThe words, in one plain typeface:\nMending Morning (size 88, bold, columns 1 to 4)\nBring something broken. Take it home working. (size 40, columns 1 to 3)\nSaturday, 10 till 1 (size 32, bold, columns 1 and 2)\nThe old library, upstairs (size 32, columns 3 and 4)\nLamps, zips, toasters and bikes. The tea is free. You don't need to book. (size 28, columns 1 and 2)", note: "Same words, same sizes, same columns by number. Only the margin changes, and the columns change with it." } }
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
      ["Does a twelve-column grid mean twelve things side by side?", "No. It means more places where a block may start and stop."]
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

  CR.spine();
})();

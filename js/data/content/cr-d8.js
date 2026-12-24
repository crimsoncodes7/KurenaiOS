/* Kurenai OS — data/content/cr-d8.js (AUTHORED)
   Creatives · Graphic design, Unit 8: Export. Three lessons (D8.1–D8.3) and the unit's project,
   which closes the Design track, WHOLE in this one file (loaded on first use), laid out as cr-d4.js.
   The block types are cr-w1.js's (KOS.crTopic). Every studio, name and line of copy is original to
   KurenaiOS; Noon Bread and Long Shelf are Design 5's invented studios.
   Computed by program: pixels = mm ÷ 25.4 × ppi, rounded; a page in a 72-to-the-inch app = mm ÷ 25.4
   × 72, rounded. The file sizes and the damage figures in D8.1 were MEASURED (a photo of hills and a
   flat notice, both 1080 by 1080; JPG and WebP at quality 80 of 100; damage = mean colour error).
   Checked on the official help pages, December 2026: Figma exports PNG, JPG, SVG and PDF on every plan
   (SVG and PDF at 1x only, no CMYK option); Canva's free plan has PNG, JPG and PDF, and see-through
   backgrounds, SVG and CMYK are paid; Canva's "Crop marks and bleed" is one switch, adds 3.175 mm a side,
   and makes an A4 come out about 222 by 309 mm.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Animation", "not in this track"], ["Coding", "not in this track"]];

  /* ================= D8.1 · Pixels or shapes ================= */
  C["creatives:D8.1"] = {
    pages: [
      { t: "Two ways to save a picture", blocks: [
        { p: "You have made marks, posters and screens. All of them are still inside your design app. To export is to save a copy that other people can open without it." },
        { p: "Every exported picture is made of one of two things:" },
        { list: ["Pixels: a grid of coloured dots, like a wall of tiny tiles. The technical word is raster.", "Shapes: a list of instructions, such as \"a black circle, this wide, here\". The technical word is vector."] },
        { p: "At the size you made it, they look the same. The difference shows when somebody makes the picture bigger." },
        { pair: { before: "\"I'll save it as whatever the app offers first.\"", after: "\"It's a mark, and it will go on a sign. It has to be shapes.\"", why: "The type of file decides what the next person can do with it. That is much harder to put right later." } },
        { callout: { t: "This lesson's skill", body: "Choose the type of file that suits the picture and the place it is going." } }
      ] },
      { t: "Make it bigger", blocks: [
        { p: "Here is a round shape, saved very small and then made twice as big. The solid part is the shape. The thin lines are empty page. First as pixels:" },
        { ex: { label: "Pixels, twice as big", text: "▁▁▁▁████████▁▁▁▁\n▁▁▁▁████████▁▁▁▁\n████████████████\n████████████████\n████████████████\n████████████████\n████████████████\n████████████████\n▁▁▁▁████████▁▁▁▁\n▁▁▁▁████████▁▁▁▁", note: "Each tile has only become a bigger tile. Most apps blend the steps together, so you see a soft, blurry edge and not a staircase." } },
        { ex: { label: "Shapes, twice as big", text: "▁▁▁▁▁██████▁▁▁▁▁\n▁▁████████████▁▁\n▁██████████████▁\n████████████████\n████████████████\n████████████████\n████████████████\n▁██████████████▁\n▁▁████████████▁▁\n▁▁▁▁▁██████▁▁▁▁▁", note: "The app reads the instruction \"a circle\" again and draws a new one at the new size. The edge is as good as the screen allows." } },
        { p: "So shapes can be any size. Pixels have one size where they look right, and they can be shown smaller, but not much bigger." },
        { pair: { before: "A sign maker gets a mark 48 pixels wide and needs it 1200 wide.", after: "The sign maker gets the mark as shapes.", why: "1200 ÷ 48 = 25, so every pixel would have to cover a patch 25 wide. Nothing can put back detail that was never saved." } }
      ] },
      { t: "Five types to know", blocks: [
        { list: ["PNG: pixels. It keeps every one exactly. Parts of it can be see-through.", "JPG, also written JPEG: pixels. It throws away detail that you would hardly miss, to make a small file. No see-through parts.", "WebP: pixels. It can do either job, and the file is often smaller. It was made for websites, and some older programs can't open it.", "SVG: shapes. Sharp at any size.", "PDF: a whole page, with its shapes, words and photos together, at a fixed size. Made for printing and for sending."] },
        { p: "The type is the last part of a file's name, after the dot: long-shelf.png. If you can't see it, your computer may be hiding it, and the file's information or properties will tell you." },
        { callout: { t: "Renaming isn't converting", body: "If you change .png to .svg by hand, the inside is still pixels. To get another type, export again from the design app." } },
        { p: "And a photo is always pixels. An SVG or a PDF can carry a photo inside it, but the photo doesn't turn into shapes." }
      ] },
      { t: "What JPG throws away", blocks: [
        { p: "JPG was made for photos. A photo has so many slightly different colours that nobody notices when some of them are changed a little. We measured one:" },
        { ex: { label: "A photo of hills and trees, 1080 by 1080", text: "PNG: 1,740 KB\nJPG: 197 KB\nWebP: 161 KB", note: "KB means kilobytes: how much room the file takes. The JPG is about nine times smaller than the PNG, and at normal size you can't see what is missing." } },
        { p: "Then a flat notice: one mark, two lines of words, two colours." },
        { ex: { label: "A flat notice, 1080 by 1080", text: "PNG: 29 KB\nJPG: 46 KB", note: "Here the JPG is bigger AND worse. The PNG has 254 colours, nearly all of them the soft edges of the letters. The JPG has 8,345: faint dirty specks round every hard edge, like dust." } },
        { p: "Your own numbers will be different. The pattern stays the same:" },
        { list: ["Photos and soft shading: JPG.", "Words, flat colours and hard edges: PNG."] }
      ] },
      { t: "Don't save a JPG twice", blocks: [
        { p: "Each time you change a JPG and save it as a JPG again, it is squeezed again, and a bit more is thrown away. We made a tiny change to the flat notice, a move of 3 pixels, and saved it. Then we did it again, and again:" },
        { ex: { label: "The damage, with the first save counted as 1", text: "After 1 save: 1\nAfter 5 saves: 1.9\nAfter 10 saves: 2.7\nAfter 20 saves: 4", note: "Damage here means how far the colours have drifted from the true ones, on average. No later save does as much harm as the first one, but they add up, and it never goes back down." } },
        { pair: { before: "Open the JPG, change the date, save it as a JPG. Next month, do it again.", after: "Open the DESIGN, change the date, export a new JPG.", why: "Every copy now comes from the clean original, so every copy is a first save." } },
        { p: "It can also happen behind your back. Chat apps usually squeeze the pictures you send. If yours can send a picture as a document or a file, use that for finished work." },
        { callout: { t: "There is no cure", body: "Saving a damaged JPG as a PNG keeps the damage, exactly." } }
      ] },
      { t: "See-through, or white?", blocks: [
        { p: "A see-through part of a picture is really empty: whatever is behind it shows. White isn't empty. White is a colour." },
        { ex: { label: "Noon Bread's clock, with a real hole in its ring, laid on a green page", text: "Saved as a PNG with nothing behind it: green all round the clock, and green inside the ring.\nSaved as a JPG: a white square with a clock in it.\nSaved as a PNG with a white page behind it: the same white square.", note: "The third one catches people out. PNG CAN be see-through, but only if the design was." } },
        { steps: ["In your design app, take away the page's own colour. Don't make it white: remove it.", "Check the holes. A hole that was painted white stays white, as in Design 5.", "Export as PNG or SVG.", "Lay the result on a strong colour and look."] },
        { p: "PNG, WebP and SVG can all be see-through. JPG never is: it fills the empty part with a solid colour, usually white." }
      ] },
      { t: "Which one? Ask in this order", blocks: [
        { steps: ["Will it be printed as a page? PDF.", "Is it a mark or an icon that will be used at many sizes? SVG.", "Is it a photo, or mostly a photo? JPG.", "Anything else, or something see-through? PNG."] },
        { p: "Stop at the first yes. The first two are about the place, the last two about the picture." },
        { ex: { label: "Noon Bread's list", text: "The menu cards, from a printing firm: PDF\nThe mark, for the bread van and for the paper bags: SVG\nA photo of a rye loaf, for a food magazine's web page: JPG\nThe word SOLD OUT on a flat red square, to post online: PNG\nThe mark, to lay over a video in an app that can't open SVG: PNG, see-through", note: "One mark, two types, because the video app can't open the first one." } },
        { callout: { t: "The place has the last word", body: "If a website or a print shop tells you which types it takes, give it one of those. Then choose the best of what is allowed." } }
      ] },
      { t: "What a free plan gives you", blocks: [
        { p: "Checked on both apps' own help pages in December 2026:" },
        { list: ["Figma, free plan: PNG, JPG, SVG and PDF. A PNG can be see-through.", "Canva, free plan: PNG, JPG and PDF. See-through backgrounds and SVG need a paid plan."] },
        { p: "So for an SVG or a see-through mark, use Figma. If your mark is in Canva, build it again in Figma: the marks in Design 5 are a few filled shapes with numbers, so it takes five minutes." },
        { p: "In Canva, choosing a different size or quality as you download may need a paid plan too. Make the page the size you need from the start, and you won't miss it. That is the next lesson." },
        { callout: { t: "If an app asks you to pay", body: "Plans change. If something here has moved to a paid plan, don't buy it for a study. Try the other app." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is done in the Writing Desk, and its list is already there. Its answers are at the bottom of this page, for afterwards." },
        { ex: { label: "D8.1·b · Stretch it", text: "The mark is Noon Bread's from Design 5: a clock with one hand.\n\nPage 1: 48 by 48, white. Measured from the top left corner:\nA black circle 48 wide, at 0 across and 0 down\nA white circle 36 wide, at 6 across and 6 down\nA black bar 6 wide and 11.5 high, at 21 across and 12.5 down\nExport this page as a PNG, at its own size.\n\nPage 2: 1080 by 1080, white.\nOn the left: put the PNG in, and stretch it until it is 480 wide. Left 40, top 300.\nOn the right: the same mark, drawn again as shapes. A black circle 480 wide at left 560, top 300. A white circle 360 wide at left 620, top 360. A black bar 60 wide and 115 high at left 770, top 425.\n\nUnder each, write what it is made of and one place where you could use it. Put a star by the one for a shop sign.", note: "Look at the curves and at the end of the clock's hand. The straight sides give the least away." } },
        { ex: { label: "D8.1·c · Three files on orange", text: "Make this in Figma: Canva's free plan can't save a see-through picture.\n\nThe mark is Long Shelf's. Page: a frame 480 by 480, with its fill taken away. Four black rectangles, #000000:\nBook 1: 100 wide, 360 high, at 30 across and 60 down\nBook 2: 100 wide, 420 high, at 190 across and 0 down\nBook 3: 100 wide, 300 high, at 350 across and 120 down\nThe shelf: 480 wide, 60 high, at 0 across and 420 down\n\nExport the frame three times: as a PNG, a JPG and an SVG.\n\nA new page: 1080 by 1080, orange, #F28C28. Bring the three files back in, each made 300 wide with the Scale tool, at top 200, with their left sides at 45, 390 and 735.\n\nUnder each, write its type and what you see between the books. Then finish two sentences:\n\"For the sign maker I'd send the…\"\n\"On top of a coloured poster I'd never use the…\"", note: "The drawing, the size and the background are the same three times. Only the type changes." } },
        { ex: { label: "The answers to study a", text: "1. JPG. It is a photo.\n2. PDF. It is printed as a page.\n3. PNG. Flat colours and hard edges.\n4. SVG. One mark, three sizes.\n5. PNG, see-through. A JPG would bring a white box with it.\n6. JPG. Nearly all of it is a photo.\n7. PDF. It is printed as a page, at home this time.\n8. PNG. Flat colours again, and the blog can't take the SVG.", note: "A different answer with a good reason can be right too. A mark or a flat drawing as a JPG isn't." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three files on orange\". It passes this unit's check." },
        { beginner: { text: "PNG: orange between the books. Good.\nJPG: a big white square. Bad!\nSVG: orange between the books. It looks the same as the PNG.\n\"For the sign maker I'd send the SVG, because it can get bigger.\"\n\"On top of a coloured poster I'd never use the JPG, because of the white square.\"\nThe three aren't quite in a line, and I wrote the labels in two different sizes.", note: "The labels are untidy. But all three files are there, each was judged by what it does on the page, and both reasons are about the file and the place: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Pixels: dots. One best size. Shapes: instructions. Any size.", "Printed as a page: PDF.", "Mark or icon: SVG.", "Photo: JPG.", "Words, flat colours, see-through: PNG.", "Never re-save a JPG. Go back to the design.", "White isn't see-through. Test on a strong colour.", "Renaming isn't converting.", "Free: Figma has all four. Canva has no SVG and no see-through."] }
      ] }
    ],
    flashcards: [
      ["What is the difference between a raster picture and a vector picture?", "Raster is a grid of coloured pixels. Vector is a set of instructions for drawing shapes."],
      ["Why does a small PNG look blurry when it is stretched?", "Its pixels only get bigger. Detail that was never saved can't be put back."],
      ["Which file type suits a mark that will be used on a pen and on a shop sign?", "SVG. It is made of shapes, so it is sharp at any size."],
      ["Which file type usually suits a photo, and why?", "JPG. It throws away detail you would hardly miss, so the file is much smaller."],
      ["Why is JPG a poor choice for a picture with flat colours and words?", "It leaves faint specks round every hard edge, and the file may not even be smaller than a PNG."],
      ["You need to change the date on a poster you exported as a JPG. What do you open?", "The original design, not the JPG. Saving a JPG again throws away more detail each time."],
      ["What happens to the see-through parts of a design when you export it as a JPG?", "They are filled with a solid colour, usually white."],
      ["You rename mark.png to mark.svg. What is inside the file now?", "Still pixels. To get shapes, export it again from the design app."],
      ["Which file type suits a flyer for a print shop?", "PDF. It holds the whole page, with its shapes, words and photos, at a fixed size."]
    ]
  };
  CR.lesson({ id: "D8.1", unit: "D8", title: "Pixels or shapes", min: 45, skill: "the type of file that suits the picture and the place",
    studies: [
      { id: "a", t: "Eight jobs", min: 10, tool: "desk",
        give: "Eight things that Long Shelf, a second-hand bookshop, has to send to somebody, with the place each one is going", vary: "The TYPE of file for each: PNG, JPG, SVG or PDF, with a reason of a few words",
        setup: "Long Shelf is a second-hand bookshop. After each job write PNG, JPG, SVG or PDF, and a reason of a few words. The reason should name the picture or the place.\n\nOne done for you:\nThe mark, for the maker of the shop's sign: SVG. It has to get much bigger.\n\n1. A photo of the shelves, for the top of the website:\n\n2. An A5 flyer, for the print shop:\n\n3. A square post: a yellow page with six big black words:\n\n4. The mark, for a festival's T-shirts, printed at three sizes:\n\n5. The mark, to go on a friend's green poster. Her app takes only PNG and JPG:\n\n6. A poster that is one big photo with a small title, to put on a website:\n\n7. A page of opening hours that customers will print at home:\n\n8. A drawing in five flat colours, for a blog that takes only PNG and JPG:\n\nNow check them on the notes page. The one I was least sure about, and why:\n" },
      { id: "b", t: "Stretch it", min: 14, tool: "outside",
        give: "Noon Bread's mark from Design 5, worked out once at 48 wide and once at 480. The numbers are on the notes page \"Material for the studies\"", vary: "Only what the mark is MADE OF, in " + FREE + ": pixels stretched to 480, beside shapes drawn at 480. Star the one for a shop sign, save the page as a picture and add it here" },
      { id: "c", t: "Three files on orange", min: 14, tool: "outside",
        give: "Long Shelf's mark, four black rectangles with nothing behind them, and an orange page to test it on. The numbers are on the notes page \"Material for the studies\"", vary: "Only the TYPE of file, in Figma (free): the same mark exported as a PNG, a JPG and an SVG. Write what you see under each, save the page as a picture and add it here" }
    ],
    check: { skill: "The type of file suits the picture and the place", rows: ["For every file you chose, does the type suit what is in the picture?", "Does it also suit the place: how big it gets, what is behind it, and who has to open it?"],
      good: "One or two choices may be arguable, and your reasons may be short. That is fine. Pass if you can say why another type would be worse for each file you chose, and no mark or flat drawing went out as a JPG. Ignore the files you made only to compare, and how many pixels wide things are: that is the next lesson.",
      ignore: IGNORE } });

  /* ================= D8.2 · The right size ================= */
  C["creatives:D8.2"] = {
    pages: [
      { t: "One size on the page, more dots on the screen", blocks: [
        { p: "Lesson 1 chose the type of file. This one chooses its size. On a screen, size means how many pixels wide and high the picture is." },
        { p: "In Design 7 a phone page was 390 wide. But many phones have finer screens than that: they use 3 real dots for each of those 390. So a picture that fills the page needs 1170 pixels to look sharp." },
        { ex: { label: "A picture that is 390 wide on the page", text: "1x: 390 pixels. An ordinary screen.\n2x: 780 pixels. Many laptops and tablets.\n3x: 1170 pixels. Many phones.", note: "1x, 2x and 3x say how many dots stand side by side for each unit of the page. You will see them in file names too." } },
        { list: ["Not told anything? Send 2x, and 3x if it is mainly for phones.", "A website or an app that gives you a size in pixels means exactly that size.", "SVG needs none of this. It is shapes."] },
        { p: "Bigger than needed looks fine, but the file is heavy and slow to load. Smaller than needed looks soft, and nothing can fix it afterwards." },
        { callout: { t: "This lesson's skill", body: "Enough pixels for the screen or the paper, and room for the cut." } }
      ] },
      { t: "Getting those sizes out", blocks: [
        { p: "Always go back to the design and export it bigger. Never stretch the small picture." },
        { list: ["Figma: in the export settings you can type 2x or 3x. You can also type a width with a w: 512w makes a picture 512 wide.", "Canva, free plan: make a new page at the full size, 1170 wide for example. Copy your design in as one group and make the whole group bigger. Then download."] },
        { ex: { label: "A small set for a mark that goes on a website", text: "16 and 32: the browser tab, at 1x and 2x\n180: the picture on an iPhone's home screen. Give it a solid background\n512: the large one, for app lists", note: "These are common sizes, not laws. Use the list that the website or the app gives you." } },
        { pair: { before: "One PNG 512 wide, shrunk by whoever needs it.", after: "Each size exported from the mark drawn 480 wide, and looked at.", why: "At 16 a mark has almost no pixels to spare. Your test from Design 5 tells you whether the small ones still work. If the lockup doesn't, export the mark alone." } }
      ] },
      { t: "Paper counts in millimetres", blocks: [
        { p: "A sheet of paper has no pixels. So you decide how many to put on each inch of it. That number is called ppi, pixels per inch. Print shops often write dpi and mean the same thing." },
        { list: ["300 for anything you hold in your hand: a flyer, a card, a book cover.", "150 is enough for a big poster that people see from a few steps away."] },
        { p: "One inch is 25.4 mm. So the sum is: millimetres ÷ 25.4 × ppi." },
        { ex: { label: "A4 at 300 ppi", text: "Across: 210 ÷ 25.4 × 300 = 2480\nDown: 297 ÷ 25.4 × 300 = 3508", note: "Round to a whole pixel." } },
        { ex: { label: "The usual sheets at 300 ppi", text: "A3, 297 by 420 mm: 3508 by 4961\nA4, 210 by 297 mm: 2480 by 3508\nA5, 148 by 210 mm: 1748 by 2480\nA6, 105 by 148 mm: 1240 by 1748", note: "Each sheet is the one above it folded in half. That is why a number from one line comes back in the next." } }
      ] },
      { t: "Will this picture print well?", blocks: [
        { p: "Turn the sum round. Take the pixels you have and divide by the inches they must cover." },
        { ex: { label: "A picture 1080 pixels wide, printed across the whole sheet", text: "A6: 261 ppi. Good.\nA5: 185 ppi. A little soft in the hand.\nA4: 131 ppi. Soft.\nA3: 92 ppi. You can see that something is wrong.", note: "The picture never changed. The same 1080 pixels were spread over more and more paper." } },
        { pair: { before: "The poster from Design 6 as a PNG 1080 wide, on A3: 92 ppi.", after: "The same design exported at 3x, 3240 wide, on A3: 277 ppi.", why: "Three times the pixels on the same paper. For a poster on a wall that is plenty." } },
        { p: "A PDF is easier still. Its words and shapes are drawn fresh at any size, so they have no ppi. Only the photos in it do." },
        { callout: { t: "A photo in a PDF", body: "It still needs its own 300. If the photo is 100 mm wide on the paper, it should be about 1181 pixels wide." } }
      ] },
      { t: "Room for the cut", blocks: [
        { p: "A print shop prints on bigger paper and then cuts the sheets to size, many at a time. The cut can land a tiny bit to one side. So three lines matter:" },
        { list: ["The trim: where the cut should land. This is the finished size.", "The bleed: 3 mm of extra colour outside the trim, on every side. It is cut off. In the UK most shops ask for 3.", "The safe area: 5 mm inside the trim. Words, faces and logos stay in it."] },
        { ex: { label: "A flyer's left edge, one character for each millimetre", text: "████████████████  the background\n▁▁▁█████████████  what is left after the cut\n▁▁▁▁▁▁▁▁████████  the words", note: "The background starts at the very edge of the file. The cut lands 3 mm in. The words don't start until 5 mm after that." } },
        { pair: { before: "The orange background stops exactly at the edge of the flyer.", after: "The orange carries on for 3 mm past the edge.", why: "If the cut lands half a millimetre too far out, the first one has a thin white line down its side. The second one can't." } },
        { ex: { label: "The size of the file, with 3 mm of bleed on every side", text: "A5: 154 by 216 mm. At 300 ppi, 1819 by 2551\nA4: 216 by 303 mm. At 300 ppi, 2551 by 3579", note: "Two sides each way, so add 6 to the width and 6 to the height." } },
        { callout: { t: "White page? No bleed needed", body: "If nothing coloured touches the edge, there is nothing to run past it. The safe area still counts." } }
      ] },
      { t: "Light and ink", blocks: [
        { p: "A screen makes colours by mixing light: red, green and blue. That is RGB. Every code you have used, such as #F28C28, is an RGB colour." },
        { p: "A printer mixes inks: cyan, magenta, yellow and black. That is CMYK. The K stands for key, which is the black." },
        { p: "Ink can't glow. Very bright screen colours, above all the neon ones, come out softer and duller on paper." },
        { pair: { before: "A flyer that depends on a glowing lime green.", after: "A flyer in a deep green, printed once as a test before you order 200.", why: "One sheet of paper tells you more about the colour than any setting in the app." } },
        { list: ["The free plans of Figma and Canva give you an RGB file.", "A home printer is meant to be sent RGB. It changes it to ink by itself.", "Many print shops will change it for you too. Ask, or read their page about artwork."] },
        { callout: { t: "Lean on contrast", body: "Colours move a little in print. Dark words on a pale page stay readable even when both of them shift." } }
      ] },
      { t: "At home, or at a print shop", blocks: [
        { h: "Your own printer" },
        { list: ["Many home printers can't print right up to the edge. Leave about 15 mm white all round, and call it a border.", "Use the finished size, A4 for example, with no bleed.", "In the print window choose Actual size, or 100%. \"Fit\" may quietly shrink your page."] },
        { h: "A print shop" },
        { p: "Every shop has a page about artwork, and its rules beat this lesson's. Look for five things:" },
        { list: ["The finished size", "How much bleed, and how far in the words must stay", "Which files it takes: nearly always PDF", "What it does with RGB colours", "Whether you can have one test copy, called a proof"] },
        { pair: { before: "\"Here's my file, please print it.\"", after: "\"A5, one side, 3 mm of bleed included, 50 copies. Could I see a proof?\"", why: "The first starts a week of emails. The second answers the questions before anyone asks." } }
      ] },
      { t: "A true-size PDF from a free app", blocks: [
        { h: "Figma" },
        { p: "Figma has no millimetres. In its PDFs, 72 units make one inch. So the poster from Design 6, 1080 wide, comes out 381 mm wide: bigger than A3. Make the page the right size before you export:" },
        { ex: { label: "Page sizes for a PDF from Figma", text: "A4: 595 by 842\nA4 with 3 mm of bleed: 612 by 859\nA5: 420 by 595\nA5 with 3 mm of bleed: 437 by 612", note: "Millimetres ÷ 25.4 × 72. Figma has no bleed setting, so the bleed is simply part of the page. Tell the shop that it is included." } },
        { steps: ["Copy your page. Use the Scale tool to make the copy the finished size, 420 wide for A5. It shrinks words, corners and lines together.", "For your own printer: put a copy 510 wide in the middle of a white A4 page, 595 by 842. That leaves 15 mm or more all round. Export it as a PDF, and you are done.", "For a print shop, with bleed: make a new page at the size with bleed, and put the copy from step 1 in the middle of it.", "Pull only the background out to the edges of the new page. Export that."] },
        { h: "Canva" },
        { p: "Start a new page in millimetres, with the bleed already in its size: 154 by 216 for A5. Copy your design in as one group, make it 148 wide and put it in the middle. Pull the background out to the edges. Download it as a print PDF. For your own printer, use an A4 page and make the group 180 wide." },
        { p: "Canva also has a switch called \"Crop marks and bleed\". Crop marks are thin lines outside the corners that show where to cut. Use it only if the shop asks for them, and then start from the FINISHED size, because Canva adds its own bleed. The PDF comes out bigger, to make room for the lines: an A4 is about 222 by 309 mm." },
        { callout: { t: "Trust the file, not the app", body: "Open the PDF and look up its page size in the document's properties or information. If it isn't the size you meant, go back." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is done in the Writing Desk, and its list is already there. Do the sums first. Then check them at the bottom of this page." },
        { ex: { label: "D8.2·b · The safe edge", text: "This is an A5 flyer with its bleed, drawn at 5 units for each millimetre. Page: 770 by 1080. So 3 mm is 15, and 5 mm is 25.\n\nTwo thin guide boxes, no fill, kept on top of everything:\nThe trim: left 15, top 15, 740 wide, 1050 high\nThe safe area: left 40, top 40, 690 wide, 1000 high\n\nSeven parts. Build them exactly like this first:\n1. The background, #1F4E5F: left 15, top 15, 740 wide, 1050 high\n2. A band, #F28C28: left 15, top 905, 740 wide, 160 high\n3. Swap Day (size 120, bold, white): left 25, top 20\n4. Saturday, 10 till 1 (size 44, white): left 40, top 190\n5. A picture, a flat box, #F4E9CD: left 215, top 300, 540 wide, 480 high\n6. Bring one, take one (size 40, bold, #1F1F1F): left 40, top 930\n7. The old library, upstairs (size 28, #1F1F1F): left 470, top 1035\n\nNow go round all four sides of every part. A side may go right to the edge of the PAGE, or stay inside the safe area. It may never stop in between.", note: "Two of the seven are already right. Before you save, copy the page, hide the guides on the copy and cover the outer 15 with white strips: that is the flyer after the cut." } },
        { ex: { label: "D8.2·c · 1x, 2x, 3x", text: "A tile for Noon Bread, 120 by 120, #F4E9CD:\nA black circle 64 wide, at 28 across and 10 down\nA circle 48 wide in the tile's colour, at 36 across and 18 down\nA black bar 8 wide and 15 high, at 56 across and 27 down\nOpens at 12 (size 12, bold, black, centred), at 88 down\n\nSave it as a PNG three times:\nFigma: export at 1x, 2x and 3x\nCanva: three pages, 120, 240 and 360 square, with the whole tile made 2 and 3 times bigger on the last two\n\nA new page: 1200 by 480, white. Put the three pictures side by side, each stretched to 360 wide, at top 40, with their left sides at 30, 420 and 810.\n\nUnder each, write how many pixels wide the file really is. Put a star by the smallest one you would accept.", note: "A phone with a 3x screen does just this: it covers a tile that is 120 wide with 360 dots. Zoom in until you can see the difference, and look at the words first." } },
        { ex: { label: "The answers to study a", text: "1. 1074\n2. 1280\n3. 24, 48 and 72\n4. 1654 by 709\n5. 591 by 1772\n6. 56 by 156 mm, so 661 by 1843\n7. 2480 by 3508", note: "One pixel more or less is only rounding. If number 6 is far out, you probably added 3 to each side length instead of 6. Look at number 7 again, too: A2 at 150 is the same as A4 at 300." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"The safe edge\". It passes this unit's check." },
        { beginner: { text: "The background fills the whole page now, 770 by 1080.\nThe orange band goes to the left, right and bottom edges.\n\"Swap Day\" moved to left 40, top 40. It is very close to the line under it.\nThe picture is narrower. It stops at the safe line on the right.\n\"The old library, upstairs\" is under \"Bring one, take one\", at left 40.\nOn the copy with the white strips, nothing is cut that matters.", note: "The title is a bit squashed against the date, and the picture could have run off the edge for a bolder look. But every side either reaches the page's edge or stays inside the safe line: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Screen: 2x as a habit, 3x for phones. SVG needs neither.", "Export bigger from the design. Never stretch.", "Paper: mm ÷ 25.4 × ppi. 300 in the hand, 150 on a wall.", "A4 is 2480 by 3508. A5 is 1748 by 2480.", "Bleed 3 mm out. Words 5 mm in.", "With bleed: add 6 mm to the width and the height.", "Ink is duller than light. Print one first.", "Home: white border, Actual size.", "Figma PDF: 72 units to the inch. A4 is 595 by 842.", "Open the PDF and read its page size."] }
      ] }
    ],
    flashcards: [
      ["What does exporting a picture at 2x mean?", "It gets twice as many pixels across and down as its size on the page, for screens with finer dots."],
      ["A picture is 390 wide on a phone page. How many pixels wide should it be for a 3x screen?", "1170. (390 × 3.)"],
      ["How do you turn millimetres into pixels for print?", "Divide by 25.4 to get inches, then multiply by the pixels per inch, usually 300."],
      ["What ppi is usual for print held in the hand, and what is enough for a big poster on a wall?", "300 in the hand. About 150 for a big poster seen from a few steps away."],
      ["What is bleed?", "Extra colour outside the finished edge, usually 3 mm, that is cut off. It stops a white line if the cut lands a little to one side."],
      ["How far inside the cut should words and logos stay?", "About 5 mm, so that a cut that is slightly out can't touch them."],
      ["An A5 flyer is 148 by 210 mm. How big is the file with 3 mm of bleed on every side?", "154 by 216 mm. There are two sides each way, so 6 is added to each."],
      ["Why can a bright green on screen look dull on paper?", "A screen mixes light and a printer mixes ink, and ink can't make the brightest colours."],
      ["You are printing at home. What should you choose instead of \"Fit\" to keep the true size?", "Actual size, or 100%."]
    ]
  };
  CR.lesson({ id: "D8.2", unit: "D8", title: "The right size", min: 50, skill: "enough pixels for the place, and room for the cut",
    studies: [
      { id: "a", t: "Seven sizes", min: 12, tool: "desk",
        give: "Seven jobs with their sizes on the page or on paper, and the two sums. The answers are on the notes page \"Material for the studies\"", vary: "The number of PIXELS each one needs. Work it out first, then check",
        setup: "Write the size in pixels after each job. You may use a calculator.\n\nScreen: size on the page × 1, 2 or 3.\nPaper: millimetres ÷ 25.4 × ppi, rounded to a whole pixel. Do it for the width and the height.\n\nOne done for you:\nA business card, 85 by 55 mm, at 300 ppi: 1004 by 650\n\n1. A picture that is 358 wide on the page, for a 3x phone. How wide?\n\n2. A picture that is 640 wide on the page, for a 2x laptop. How wide?\n\n3. An icon that is 24 wide in an app, at 1x, 2x and 3x. How wide is each file?\n\n4. A ticket, 140 by 60 mm, at 300 ppi, no bleed:\n\n5. A bookmark, 50 by 150 mm, at 300 ppi, no bleed:\n\n6. The same bookmark with 3 mm of bleed on every side. First in mm, then in pixels:\n\n7. A wall poster, A2, 420 by 594 mm, at 150 ppi, no bleed:\n\nNow check them on the notes page. Any that were wrong, and what I had missed:\n" },
      { id: "b", t: "The safe edge", min: 15, tool: "outside",
        give: "An A5 flyer with its trim and its safe area drawn in, and seven parts, some of them too close to the cut. The numbers are on the notes page \"Material for the studies\"", vary: "Only WHERE THE SIDES of each part stop, in " + FREE + ": at the edge of the page, or inside the safe area. The words, their sizes and the colours stay. Put a copy after the cut beside it, save both as one picture and add it here" },
      { id: "c", t: "1x, 2x, 3x", min: 14, tool: "outside",
        give: "A small tile for Noon Bread with a mark and three words, all worked out on the notes page \"Material for the studies\"", vary: "Only the number of PIXELS in the file, in " + FREE + ": 120, 240 and 360 wide, all shown at the same size. Star the smallest you would accept, save the page as a picture and add it here" }
    ],
    check: { skill: "Big enough for its place, with room for the cut", rows: ["Does everything you chose have enough pixels for its place, by the sum or to your eye? (Not about pixels? Answer yes.)", "If it will be cut: does colour run past the edge, and do the words stay inside the safe line? (Not for print? Answer yes.)"],
      good: "A sum may be a pixel out, or wrong at first if you found out why, and the flyer may feel cramped. That is fine. Pass if nothing on the flyer stops between the page's edge and the safe line. In \"1x, 2x, 3x\", judge only the one with the star: its words should look clean to you, not soft. Ignore how good the flyer looks, and what the files are called: names are the next lesson.",
      ignore: IGNORE } });

  /* ================= D8.3 · A set someone can use ================= */
  C["creatives:D8.3"] = {
    pages: [
      { t: "The person who wasn't there", blocks: [
        { p: "You know what every file is, because you made them all this week. Now think of the person who opens the folder without you: a friend, a print shop, or you a year from now." },
        { ex: { label: "A folder on somebody's desktop", text: "logo.png\nlogo2.png\nlogo final.png\nlogo final FINAL use this one.png\nFrame 47.pdf\nUntitled.svg", note: "Which one goes on the sign? You would have to open all six, and you still might not be sure." } },
        { p: "So the last step of a design isn't a drawing. It is a small, tidy set, called an export kit: the right files, named, sorted and checked." },
        { pair: { before: "\"Here are 31 files. Message me if you can't find something.\"", after: "\"Here are seven files and a note. The note says which is which.\"", why: "The second one lets the other person get on with it. That is the whole point of a kit." } },
        { callout: { t: "This lesson's skill", body: "A small set of files that somebody else can use without asking you anything." } }
      ] },
      { t: "A name in four parts", blocks: [
        { p: "A good file name answers four questions, always in the same order:" },
        { list: ["Who is it for? long-shelf", "What is it? mark, swap-post, swap-flyer", "Which one? black, white, v02", "What size? 512, 1080, a5-bleed"] },
        { ex: { label: "Four files, named", text: "long-shelf_mark_black_512.png\nlong-shelf_mark_black.svg\nlong-shelf_swap-post_v01_1080.png\nlong-shelf_swap-flyer_v02_a5-bleed.pdf", note: "Hyphens join words. Underscores separate the parts. An SVG has no size, so that part is left out." } },
        { list: ["Small letters only. Some computers treat Mark and mark as two names, and others as one.", "No spaces. In a web address they turn into %20.", "None of these: / \\ : * ? \" < > |. Windows won't allow them in a name.", "No feelings: not \"nice\", \"new\" or \"final\"."] },
        { callout: { t: "Name it before you export", body: "In Figma the exported file is named after its frame or layer, so rename that and every export is right. A slash in the name puts the file in a folder: screen/swap-post." } }
      ] },
      { t: "There is no final", blocks: [
        { p: "Something nearly always changes after \"final\". So count, and don't promise." },
        { list: ["Two digits: v01, v02, v03. With one digit, v10 may be listed before v2.", "A new number each time a file leaves you, even for one comma.", "A date instead of a number? Write it 2026-12-23, year first. Then the list sorts itself in order."] },
        { pair: { before: "You fix the opening time and send the flyer again under the same name.", after: "You fix it, call it v02, and move v01 to a folder named old.", why: "With one name for two files, nobody can tell which one the print shop has. And somebody will print the wrong one." } },
        { p: "Only the newest version belongs in the kit. The old folder stays with you." }
      ] },
      { t: "Folders by job", blocks: [
        { p: "Sort by what the files are FOR, not by their type. The person knows that they want to print something. They may not know what an SVG is." },
        { ex: { label: "Long Shelf's kit for its Swap Day", text: "long-shelf_swap-kit_v02\n   notes.txt\n   mark\n      long-shelf_mark_black.svg\n      long-shelf_mark_white.svg\n      long-shelf_mark_black_512.png\n   screen\n      long-shelf_swap-post_v02_1080.png\n      long-shelf_swap-post_v02_2160.png\n   print\n      long-shelf_swap-flyer_v02_a5-bleed.pdf\n      long-shelf_swap-flyer_v02_a5-home.pdf", note: "Seven files, three folders and a note. Files that are used together sit together." } },
        { p: "Is there a file you can't write a job for? Leave it out. Four JPGs \"just in case\" only make the right one harder to find." },
        { callout: { t: "Five to ten files", body: "That is enough for most small jobs. If you have more, check whether two of them do the same thing." } }
      ] },
      { t: "Keep the original", blocks: [
        { p: "The original is the file you can still edit: every part separate, every word still a word. An export is a one-way street. You can't get the parts back out of a PNG." },
        { p: "Even in the SVG and PDF files that Figma makes, the words are normally turned into shapes. They look right on every computer, and nobody can correct a spelling mistake in them." },
        { list: ["Figma: the original lives in your account. Any plan can also save a local copy, a .fig file. It leaves out the version history and the comments.", "Canva: the original is the design in your account. Put its name in your notes, so that you can find it.", "Keep the photos you used, at full size.", "Write down the names of your typefaces."] },
        { pair: { before: "\"I deleted the design. I've got the PDF.\"", after: "\"The PDF is for the print shop. The design stays with me.\"", why: "Next year Swap Day has a new date. From the original that takes one minute. From the PDF it means starting again." } },
        { callout: { t: "Do you give the original away?", body: "Only if somebody needs to edit it. A print shop or a sign maker needs the exports, not the design." } }
      ] },
      { t: "Open it where it will be used", blocks: [
        { p: "In your design app everything looks right, because the app has the original. So check the FILE. Close the app, and open what you exported." },
        { steps: ["The names: read the list aloud. Could a stranger choose?", "Each picture for a screen: open it on the device it is for, at its real size.", "Each see-through mark: lay it on a pale page and on a dark one.", "Each SVG: open it in a web browser and zoom in a long way. The edges stay sharp.", "Each PDF: read its page size and count its pages. Print one sheet, and measure it with a ruler.", "Last, the words: names, dates, times and prices, out loud."] },
        { pair: { before: "A white see-through mark, checked on the dark page it was made on.", after: "The same mark, opened on a white web page.", why: "On the dark page it was perfect. On the white one there is nothing to see. The kit needs a black one too." } },
        { callout: { t: "Found something?", body: "Fix it in the ORIGINAL, export again and give it a new number. Never repair the export." } }
      ] },
      { t: "A note with the set", blocks: [
        { p: "One small text file saves a page of messages. Say what each file is for, in the order somebody will need it." },
        { ex: { label: "notes.txt", text: "Long Shelf, Swap Day. Version 2, 23 December 2026\n\nFor the sign or anything big: mark, the SVG files. Black on pale colours, white on dark ones. Never smaller than 24 high.\nFor an app that can't open SVG: mark, the 512 PNG.\nFor a post: screen, the 1080 one. The 2160 one is for sharper screens.\nFor the print shop: print, a5-bleed. A5, one side, 3 mm of bleed included.\nTo print at home: print, a5-home. Choose Actual size.\n\nColours: #1F4E5F, #F28C28, #F4E9CD, #1F1F1F\nTypeface: Arial\nThe original is in Figma: long-shelf_swap\nQuestions: ask me", note: "It holds a small part of the usage sheet from Design 5. If you made one, put it in the kit too." } },
        { p: "Then try the kit on somebody. Give them the folder and one task: \"Find the file for the sign.\" Don't help. If they open the wrong one, the name is at fault, not the person." }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Studies a and b are done in the Writing Desk, and everything they need is already there. The answers to b are at the bottom of this page, for afterwards." },
        { ex: { label: "D8.3·c · Open it there", text: "Three files that you have, or can export in a minute:\n1. The Long Shelf mark as a see-through PNG, from \"Three files on orange\"\n2. The same mark as an SVG\n3. The flyer from \"The safe edge\", with its guides hidden, exported as a PDF\n\nClose the design app. Open each file in its place, and take a screenshot:\n1. The PNG on a phone in dark mode, or in any app with a dark page\n2. The SVG in a web browser, with the zoom as high as it will go\n3. The PDF in a PDF reader, with its page size showing. With its bleed, the flyer should be 154 by 216 mm\n\nA new page: 1620 by 1080, white. Put the three screenshots side by side, each 500 wide, at top 40, with their left sides at 40, 560 and 1080.\n\nUnder each, write \"fine\", or what is wrong and what you would do about it.", note: "Don't expect three times \"fine\". If you didn't make one of the files, use two and leave a gap. If a screenshot is too tall, crop it." } },
        { ex: { label: "The answers to study b", text: "1. Again. A sign needs the SVG. 200 pixels across a metre is only 5 for each inch.\n2. Again. The page is the finished size, so there is no bleed. It should be 154 by 216 mm.\n3. Fine. A white border needs no bleed.\n4. Fine. It is exactly the size the place asks for.\n5. Again. A JPG has no see-through parts, so a white mark sits on a solid box. Use a PNG or the SVG.\n6. Fine. 780 × 3 = 2340.\n7. Again. 1080 pixels across A3 is 92 ppi. Send the PDF, or a PNG at 3x.", note: "Three are fine and four go again. If you wrote \"again\" for a fine one, look at what the place asks for." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Ten bad names\". It passes this unit's check." },
        { beginner: { text: "1. noon-bread_mark_white_400.png\n2. noon-bread_mark_brown.svg\n3. noon-bread_mark-and-name_brown.svg\n4. noon-bread_post_1200.png\n5. noon-bread_post_2400.png\n6. noon-bread_menu_v02_bleed.pdf\n7. noon-bread_menu_v02_home-printer.pdf\n8. noon-bread_menu_v01_OLD.pdf\n9. noon-bread_loaf_1600.jpg\n10. noon-bread_original.fig\nNot for other people: 8, because the price is wrong. I'd move it out of the folder.", note: "The post has no version number, the menu's names forget to say A4, OLD is in capitals, and number 10 should stay at home too. But all ten follow the same order, no two can be mixed up, and the old menu can't be printed by mistake: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Who_what_which_size. The same order every time.", "Small letters, hyphens, no spaces, no \"final\".", "v01, v02. A new number each time it leaves you.", "Dates: 2026-12-23.", "Folders by job: mark, screen, print.", "Five to ten files, and a note.", "Keep the original. An export is one-way.", "Check the file, not the design.", "Fix the original, then export again."] }
      ] }
    ],
    flashcards: [
      ["What is an export kit?", "A small set of finished files, named, sorted and checked, that somebody else can use without asking."],
      ["What four things should a design file's name say, in order?", "Who it is for, what it is, which version or colour, and what size."],
      ["Why number versions with two digits, as in v01 and v02?", "So that they sort in order. With one digit, v10 may be listed before v2."],
      ["You fix a typo in a flyer you have already sent. Why give it a new version number?", "If two different files share a name, nobody can tell which one they have, and the wrong one may be printed."],
      ["Why sort a kit into folders by job and not by file type?", "People know that they want to print or post something. They may not know what an SVG is."],
      ["What is the original of a design, and why keep it?", "The file you can still edit, with its parts separate. You can't get them back out of an export."],
      ["What is the last check before you hand over a design file?", "Close the design app and open the exported file in the place where it will be used."],
      ["Why does a kit need a see-through mark in black AND in white?", "A black one disappears on a dark page, such as a phone in dark mode. A white one disappears on a pale page."],
      ["You find a mistake in an exported file. What do you fix?", "The original. Then export it again with a new version number."]
    ]
  };
  CR.lesson({ id: "D8.3", unit: "D8", title: "A set someone can use", min: 45, skill: "a small set of files that somebody else can use without asking",
    studies: [
      { id: "a", t: "Ten bad names", min: 12, tool: "desk",
        give: "The ten files in Noon Bread's folder for its Rye Week, with what is really inside each one", vary: "Only the NAMES: who, what, which, size, in the same order every time",
        setup: "Give each file a new name in the pattern who_what_which_size. Small letters, hyphens between words, no spaces. Leave out a part if it doesn't apply. Keep the ending, such as .png.\n\nOne done for you:\nimage7.png, the mark in black, see-through, 32 wide: noon-bread_mark_black_32.png\n\n1. IMG_2231.png, the mark in white, see-through, 400 wide:\n\n2. logo final.svg, the mark in brown:\n\n3. logo final FINAL.svg, the mark and the name side by side, in brown:\n\n4. Frame 12.png, the post for Rye Week, first version, 1200 square:\n\n5. Frame 12 copy.png, the same post, 2400 square:\n\n6. menu new.pdf, the Rye Week menu, second version, A4 with bleed:\n\n7. menu new 2.pdf, the same second version, A4 with a white border, for a home printer:\n\n8. menu.pdf, the first version of number 6, with a wrong price in it:\n\n9. photo (1).jpg, a rye loaf, 1600 wide:\n\n10. Untitled.fig, the design that everything came from:\n\nWhich of the ten should NOT go to other people, and why:\n" },
      { id: "b", t: "Fine, or again?", min: 12, tool: "desk",
        give: "Seven finished files, each with its facts and the place it is going", vary: "Only your VERDICT on each: fine, or again and what to change",
        setup: "After each file write FINE, or AGAIN and what you would export instead. Everything you need is in lessons 1 and 2.\n\nOne done for you:\nA photo for a website that takes JPG or PNG. The file: PNG, 9 MB. AGAIN: a photo should be a JPG, which is much smaller.\n\n1. The mark, for a shop sign one metre wide. The file: PNG, 200 pixels wide.\n\n2. The A5 flyer, for the print shop. The orange goes to the edge. The file: PDF, one page, 148 by 210 mm.\n\n3. The A5 flyer, for customers to print at home. The file: PDF, one page, 148 by 210 mm, with a white border of 15 mm.\n\n4. The post, for a place that asks for 1080 by 1080. The file: PNG, 1080 by 1080, flat colours and words.\n\n5. The white mark, to go on a friend's dark green poster. The file: JPG, 2000 pixels wide.\n\n6. A photo that is 780 wide on the page, for tablets and 3x phones. The file: JPG, 2340 pixels wide.\n\n7. A wall poster, A3. The file: PNG, 1080 by 1528, mostly words and shapes.\n\nNow check them on the notes page. The one I got wrong, or found hardest, and why:\n" },
      { id: "c", t: "Open it there", min: 16, tool: "outside",
        give: "Three files from lessons 1 and 2, and a place to open each one in. It is all on the notes page \"Material for the studies\"", vary: "Only the PLACE where each file is opened: a dark phone screen, a web browser, a PDF reader. Put the three screenshots on one page in " + FREE + ", write \"fine\" or what is wrong under each, save it as a picture and add it here" }
    ],
    check: { skill: "Somebody else could use it without asking", rows: ["Could a stranger pick the right file, or see what each one is for, without asking you?", "Is anything that would go wrong in its place either fixed or written down?"],
      good: "The names may be long, and you may have missed a fault. That is fine. Pass if every file you named or judged can be told from the others, and each decision comes from the file itself and not from how it looked in the design app. Finding a fault is a good result, not a fail. Ignore how good the designs are.",
      ignore: IGNORE } });

  CR.unit("D8", { project: { t: "An export kit", after: "D8.3",
    brief: "The last project of the track. Take one piece you are pleased with from Design 5, 6 or 7 and make it ready for other people: a screen set, a PDF for print and the mark as shapes, all named, sorted and checked. If the piece has no mark, use your studio's from Design 5. If it is a screen from Design 7, the PDF is one sheet that shows it. Work in " + FREE + ", and use Figma for the SVG. Your files stay on your computer: for each milestone, add a screenshot or a short text here.",
    milestones: ["The plan: every place the piece will go, with the type and the size of the file it needs", "The screen set: each picture exported from the design at the size on your plan, none of them stretched", "The print PDF: the right page size, with bleed for a print shop or a white border for home, and the words inside the safe line", "The kit: the mark as an SVG, names and folders, a note, and each file opened in the place it is for"] } });

  CR.spine();
})();

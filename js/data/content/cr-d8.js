/* Kurenai OS — data/content/cr-d8.js (AUTHORED)
   Creatives · Graphic design, Unit 8: Export. Three lessons (D8.1–D8.3) and the unit's project,
   which closes the Design track, WHOLE in this one file (loaded on first use), laid out as cr-d4.js.
   The block types are cr-w1.js's (KOS.crTopic). Every studio, name and line of copy is original to
   KurenaiOS; Noon Bread, Long Shelf and Low Arch are Design 5's invented studios.
   Computed by program: pixels = mm ÷ 25.4 × ppi, rounded; a page in a 72-to-the-inch app = mm ÷ 25.4
   × 72, rounded. The file sizes and the damage figures in D8.1 were MEASURED (a photo of hills and a
   flat notice, both 1080 by 1080; JPG and WebP at quality 80 of 100; damage = mean colour error).
   Checked on the official help pages, December 2026: Figma exports PNG, JPG, SVG and PDF on every plan
   (SVG and PDF at 1x only, no CMYK option); Canva's free plan has PNG, JPG and PDF, and see-through
   backgrounds, SVG and CMYK are paid; Canva's print PDF adds a 3.175 mm bleed and crop marks.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Animation", "not in this track"], ["Website code", "not in this track"], ["Colour proofs", "a print shop's job"]];

  /* ================= D8.1 · Pixels or shapes ================= */
  C["creatives:D8.1"] = {
    pages: [
      { t: "Two ways to save a picture", blocks: [
        { p: "You have made marks, posters and screens. All of them are still inside your design app. To export is to save a copy that other people can open without it." },
        { p: "Every exported picture is made of one of two things:" },
        { list: ["Pixels: a grid of coloured dots, like a wall of tiny tiles. The technical word is raster.", "Shapes: a list of instructions, such as \"a black circle, this wide, here\". The technical word is vector."] },
        { p: "At the size you made it, you can't tell them apart. The difference shows when somebody makes the picture bigger." },
        { pair: { before: "\"I'll save it as whatever the app offers first.\"", after: "\"It's a mark, and it will go on a sign. It has to be shapes.\"", why: "The type of file decides what the next person can do with it. That is much harder to put right later." } },
        { callout: { t: "This lesson's skill", body: "Choose the type of file that suits the picture and the place it is going." } }
      ] },
      { t: "Make it bigger", blocks: [
        { p: "Here is a black disc, saved very small and then made twice as big. First as pixels:" },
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
        { p: "Each time you change a JPG and save it as a JPG again, it is squeezed again, and a bit more is thrown away. We moved the flat notice 3 pixels each time and saved it over and over:" },
        { ex: { label: "The damage, with the first save counted as 1", text: "After 1 save: 1\nAfter 5 saves: 1.9\nAfter 10 saves: 2.7\nAfter 20 saves: 4", note: "Damage here means how far the colours have drifted from the true ones, on average. The first save does the most. The rest adds up slowly, and it never goes back down." } },
        { pair: { before: "Open the JPG, change the date, save it as a JPG. Next month, do it again.", after: "Open the DESIGN, change the date, export a new JPG.", why: "Every copy now comes from the clean original, so every copy is a first save." } },
        { p: "It can also happen behind your back. Chat apps usually squeeze the pictures you send. If yours can send a picture as a document or a file, use that for finished work." },
        { callout: { t: "There is no cure", body: "Saving a damaged JPG as a PNG keeps the damage, exactly." } }
      ] },
      { t: "See-through, or white?", blocks: [
        { p: "A see-through part of a picture is really empty: whatever is behind it shows. White isn't empty. White is a colour." },
        { ex: { label: "The Long Shelf mark, three black books on a shelf, laid on an orange page", text: "Saved as a PNG with nothing behind it: orange shows between the books.\nSaved as a JPG: a white square with books in it.\nSaved as a PNG with a white page behind it: the same white square.", note: "The third one catches people out. PNG CAN be see-through, but only if the design was." } },
        { steps: ["In your design app, take away the page's own colour. Don't make it white: remove it.", "Check the holes. A hole that was painted white stays white, as in Design 5.", "Export as PNG or SVG.", "Lay the result on a strong colour and look."] },
        { p: "PNG, WebP and SVG can all be see-through. JPG never is: it fills the empty part with a solid colour, usually white." }
      ] },
      { t: "Which one? Ask in this order", blocks: [
        { steps: ["Will it be printed as a page? PDF.", "Is it a mark or an icon that will be used at many sizes? SVG.", "Is it a photo, or mostly a photo? JPG.", "Anything else, or something see-through? PNG."] },
        { p: "Stop at the first yes. The first two are about the place, the last two about the picture." },
        { ex: { label: "Long Shelf's list", text: "A5 flyer for the print shop: PDF\nThe mark, for the sign maker: SVG\nA photo of the shelves for the website: JPG\nA post with flat colours and big words: PNG\nThe mark, to lay on a friend's poster in an app that can't open SVG: PNG, see-through", note: "One mark, two types, because it is going to two places." } },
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
        { p: "Study a is done in the Writing Desk, and its list is already there." },
        { ex: { label: "D8.1·b · Stretch it", text: "The mark is Noon Bread's from Design 5: a clock with one hand.\n\nPage 1: 48 by 48, white. Measured from the top left corner:\nA black circle 48 wide, at 0 across and 0 down\nA white circle 36 wide, at 6 across and 6 down\nA black bar 6 wide and 11.5 high, at 21 across and 12.5 down\nExport this page as a PNG, at its own size.\n\nPage 2: 1080 by 1080, white.\nOn the left: put the PNG in, and stretch it until it is 480 wide. Left 40, top 300.\nOn the right: the same mark, drawn again as shapes. A black circle 480 wide at left 560, top 300. A white circle 360 wide at left 620, top 360. A black bar 60 wide and 115 high at left 770, top 425.\n\nUnder each, write what it is made of and one place where you could use it. Put a star by the one for a shop sign.", note: "Look at the curves and at the end of the clock's hand. The straight sides give the least away." } },
        { ex: { label: "D8.1·c · Three files on orange", text: "Make this in Figma: Canva's free plan can't save a see-through picture.\n\nThe mark is Long Shelf's. Page: a frame 480 by 480, with its fill taken away. Four black rectangles, #000000:\nBook 1: 100 wide, 360 high, at 30 across and 60 down\nBook 2: 100 wide, 420 high, at 190 across and 0 down\nBook 3: 100 wide, 300 high, at 350 across and 120 down\nThe shelf: 480 wide, 60 high, at 0 across and 420 down\n\nExport the frame three times: as a PNG, a JPG and an SVG.\n\nA new page: 1080 by 1080, orange, #F28C28. Bring the three files back in, each 300 wide, at top 200, with their left sides at 45, 390 and 735.\n\nUnder each, write its type and what you see between the books. Then finish two sentences:\n\"For the sign maker I'd send the…\"\n\"On top of a coloured poster I'd never use the…\"", note: "The drawing, the size and the background are the same three times. Only the type changes." } }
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
        setup: "Long Shelf is a second-hand bookshop. After each job write PNG, JPG, SVG or PDF, and a reason of a few words. The reason should name the picture or the place.\n\nOne done for you:\nThe mark, for the maker of the shop's sign: SVG. It has to get much bigger.\n\n1. A photo of the shelves, for the top of the website:\n\n2. An A5 flyer, for the print shop:\n\n3. A square post: a yellow page with six big black words:\n\n4. The mark, for a festival's T-shirts, printed at three sizes:\n\n5. The mark, to go on a friend's green poster. Her app takes only PNG and JPG:\n\n6. A poster that is one big photo with a small title, to put on a website:\n\n7. A page of opening hours that customers will print at home:\n\n8. A drawing in five flat colours, for a blog that takes only PNG and JPG:\n\nThe one I was least sure about, and why:\n" },
      { id: "b", t: "Stretch it", min: 14, tool: "outside",
        give: "Noon Bread's mark from Design 5, worked out once at 48 wide and once at 480. The numbers are on the notes page \"Material for the studies\"", vary: "Only what the mark is MADE OF, in " + FREE + ": pixels stretched to 480, beside shapes drawn at 480. Star the one for a shop sign, save the page as a picture and add it here" },
      { id: "c", t: "Three files on orange", min: 14, tool: "outside",
        give: "Long Shelf's mark, four black rectangles with nothing behind them, and an orange page to test it on. The numbers are on the notes page \"Material for the studies\"", vary: "Only the TYPE of file, in Figma (free): the same mark exported as a PNG, a JPG and an SVG. Write what you see under each, save the page as a picture and add it here" }
    ],
    check: { skill: "The type of file suits the picture and the place", rows: ["For every file you chose, does the type suit what is in the picture?", "Does it also suit the place: how big it gets, what is behind it, and who has to open it?"],
      good: "One or two choices may be arguable, and your reasons may be short. That is fine. Pass if you can say why another type would be worse for each file you chose, and no mark or flat drawing went out as a JPG. Ignore the files you made only to compare, and how many pixels wide things are: that is the next lesson.",
      ignore: IGNORE } });

  CR.spine();
})();

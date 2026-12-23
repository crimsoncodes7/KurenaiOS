/* Kurenai OS — data/content/cr-d7.js (AUTHORED)
   Creatives · Graphic design, Unit 7: UI and screens. Three lessons (D7.1–D7.3) and the unit's
   project, WHOLE in this one file (loaded on first use), laid out as cr-d4.js. The block types are
   cr-w1.js's (KOS.crTopic). The Lending Shed, its screens and every line of its copy are original
   to KurenaiOS.
   THE PHONE PAGE is 390 by 844 and THE TABLET PAGE 820 by 1180, the sizes a 1170 by 2532 phone and an
   upright 1640 by 2360 tablet lay a screen out at (three and two dots to a pixel). Sizes are real sizes.
   In an example of a screen, █ words █ is a filled button, | words | an outlined one, and plain
   words a quiet one.
   THE CASE STUDY is this app: every value quoted from it was read out of css/tokens.css, css/themes.css,
   css/base.css, css/components.css, js/core/ui.js and docs/invariants/ui.md (its colours are written
   there as oklch; the codes here are those, turned to hex and rounded, by program). Contrast
   ratios are the WCAG 2 formula, computed by program, as in cr-d4.js.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Export formats", "Design 8"], ["Animation", "not in this track"]];

  /* ================= D7.1 · One screen, one main action ================= */
  C["creatives:D7.1"] = {
    pages: [
      { t: "A screen is for doing something", blocks: [
        { p: "A poster is looked at. A screen is USED. Somebody opened it because they want to get something done, and then they want to leave." },
        { p: "So a screen starts with a job. Finish this sentence before you draw: \"Someone comes here to…\"" },
        { p: "This unit designs an app for the Lending Shed, where a street shares its tools. You borrow a ladder, use it and bring it back." },
        { ex: { label: "Two screens, two jobs", text: "The list of your loans: someone comes here to see what has to go back, and when.\n\nThe step ladder: someone comes here to keep it a bit longer.", note: "The same app and the same ladder. But the first screen has to answer a question, and the second has to offer a button." } },
        { pair: { before: "\"Someone comes here to manage their account.\"", after: "\"Someone comes here to change the phone number the shed calls.\"", why: "\"Manage\" could mean twenty things, so the screen gets twenty equal buttons. A definite job tells you what to put first." } },
        { callout: { t: "This lesson's skill", body: "A stranger can see what the screen is for, and the main action clearly leads." } }
      ] },
      { t: "Three voices for a button", blocks: [
        { p: "If every button looks the same, the reader has to read them all. Give your buttons three voices instead:" },
        { list: ["Primary: filled with the accent. The thing most people came to do.", "Secondary: an outline and no fill. A real choice, but not the usual one.", "Quiet: only the words, in grey. There if you look for it."] },
        { ex: { label: "The step ladder's three buttons", text: "█ Keep it another week █\n| Return it today |\nReport damage", note: "In these notes a solid bar means filled, thin lines mean an outline, and bare words mean quiet." } },
        { p: "KurenaiOS, the app you are reading this in, does the same. Its main button is filled with red. Its ordinary one has a line round it, one pixel thick. Its quiet one is only grey words." },
        { callout: { t: "Say what it does", body: "Start the label with a verb: \"Return it today\", not \"OK\" or \"Submit\". Somebody who reads only the button should know what will happen." } }
      ] },
      { t: "Only one can shout", blocks: [
        { p: "Design 4 made the accent work by keeping it rare. The primary button is where that pays off: one to a screen." },
        { ex: { label: "Every button is important", text: "█ Keep it another week █\n█ Return it today █\n█ Report damage █", note: "Nothing is wrong with any of them. Together they say: you work it out." } },
        { p: "It isn't only a matter of taste. The UK government's design system tells its teams to avoid more than one main button on a page, because it gets harder to know what to do next." },
        { p: "Two buttons both feel primary? Go back to the job sentence. The one that finishes the sentence wins, and the other gets an outline." },
        { callout: { t: "The main action isn't always a button", body: "On KurenaiOS's Reminders page it is a wide box at the top that says \"Add a reminder…\". On a list of loans, the list itself comes first." } }
      ] },
      { t: "The order people ask in", blocks: [
        { p: "A screen is read from the top, and the reader arrives with questions. Answer them in the order they are asked:" },
        { steps: ["Where am I? A short title.", "What do I need to know? The one fact that matters today.", "What can I do about it? The main action.", "Anything else? Details, other actions, help."] },
        { ex: { label: "The step ladder, out of order", text: "The shed was started by six neighbours.\nBorrowed on Friday\nWeighs nine kilos\nStep ladder\n█ Keep it another week █\nDue back tomorrow", note: "The reason to press the button comes after the button, and the history of the shed comes before everything." } },
        { ex: { label: "The step ladder, in order", text: "Step ladder\nDue back tomorrow\n█ Keep it another week █\nWeighs nine kilos\nBorrowed on Friday", note: "The title, the fact, the action, the rest. The history has gone to another screen." } },
        { p: "On a phone this matters even more. Only the top part shows, so whatever is lower down may never be seen." }
      ] },
      { t: "Small sizes, clear voices", blocks: [
        { p: "A post is shrunk on its way to a phone. A screen isn't: it is drawn at the size it is seen. Text of size 16 on your phone page is seen at 16." },
        { p: "So there is no room for poster sizes, and the steps are small. Here are the ones KurenaiOS uses:" },
        { ex: { label: "KurenaiOS, on a computer", text: "The title of a page: 32\nThe heading of a section: 17\nThe title of a card: 15\nOrdinary text: 13.5\nSmall details: 12", note: "From 17 down, each step is 1 to 2 pixels. Size alone couldn't tell you which is which." } },
        { p: "Two quieter tools do the rest:" },
        { list: ["Weight: titles are bold, ordinary text isn't.", "Grey: details are grey. In KurenaiOS's dark theme, text is #EDEEF2 on #0D0E12, which is 16.64 : 1, and details are #83868E on #0D0E12, which is 5.30 : 1."] },
        { p: "The grey is much quieter and still passes 4.5 : 1. Quiet never means unreadable." },
        { callout: { t: "For your own phone screens", body: "Four styles are enough. Title: 28, bold. Heading: 18, bold. Body: 16. Quiet: 14, grey." } }
      ] },
      { t: "Put the action beside its thing", blocks: [
        { p: "You already group with gaps. Screens add one more tool: the card, a box of a slightly different shade that holds one thing and everything about it." },
        { p: "A KurenaiOS card has no outline and no shadow. It is one shade away from the page, with rounded corners and about 20 pixels of space inside. That is enough to say \"these belong together\"." },
        { pair: { before: "A list of three loans, and one button under it: \"Renew\".", after: "Three cards. Each has its own small button: \"Keep it longer\".", why: "Renew which one? A button acts on the thing it sits in, so put it in there." } },
        { list: ["One card, one thing.", "A button inside a card is about that card. A button outside is about the whole screen.", "Buttons repeated in every card are secondary or quiet. Three filled ones would shout again."] }
      ] },
      { t: "Dangerous buttons", blocks: [
        { p: "Deleting, leaving, cancelling a booking: these are hard to undo, and nobody should press them by accident." },
        { list: ["Keep them away from the button people press most. In KurenaiOS's Calendar, Delete is kept apart from Save.", "Ask first, and name the thing: \"Delete the step ladder?\"", "Give them their own look. A red one is usual, with a word that says why."] },
        { p: "When KurenaiOS asks before it deletes something, the Cancel button is the one already chosen, and the Enter key doesn't delete. The easy mistake is the harmless one." },
        { pair: { before: "\"Are you sure?\"  | Yes |  | No |", after: "\"Delete this loan?\"  | Keep it |  | Delete it |", why: "People press Yes without reading. In the second, each button says what it does even if the question is skipped." } },
        { callout: { t: "Can it be undone instead?", body: "If the app can put things back, let people delete straight away and offer an Undo. That is kinder than asking every time." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "All three studies use one phone page, 390 wide and 844 high, white. Everything starts at left 16 and is 358 wide. Leave the top 56 empty: the phone puts its clock there." },
        { p: "Judge it with the zoom at 100%. One check first: a capital letter at size 100, in a plain typeface, should be about 70 high. If yours is nearer 95, your app counts in points: multiply every text size here by 0.75." },
        { ex: { label: "D7.1·a · Eight lines, four voices", text: "The step ladder's screen. Start with every line at size 16, regular, #1F1F1F:\n1. Back to my loans: top 56, 24 high\n2. Step ladder: top 88, 40 high\n3. Due back tomorrow: top 132, 28 high\n4. Nobody is waiting for it: top 164, 24 high\nA picture, a flat box, #D9D9D9: top 204, 180 high\n5. How to carry it: top 404, 28 high\n6. Fold it flat first. It weighs nine kilos, so take a friend: top 436, 48 high\n7. Shelf 3, by the window: top 500, 24 high\n8. The shed is open on Saturdays, 10 to 12: top 528, 24 high\n\nUnder them, three finished buttons, 358 wide and 48 high, their words centred, size 16:\nKeep it another week: top 612, filled #1F4E5F, white bold words\nReturn it today: top 668, white with a thin outline, #767676\nReport damage: top 724, only the words, #595959\n\nGive each line ONE of these styles:\nTitle: 28, bold, #1F1F1F\nHeading: 18, bold, #1F1F1F\nBody: 16, #1F1F1F\nQuiet: 14, #595959", note: "You don't have to share the styles out evenly. One of them should be used once." } },
        { ex: { label: "D7.1·b · Five equal buttons", text: "The same screen, with a different job: someone comes here because the ladder has BROKEN.\n\nStep ladder (28, bold): top 56, 40 high\nDue back tomorrow (18, bold): top 100, 28 high\nThe picture box: top 148, 180 high\n\nFive buttons, all 358 wide and 48 high, their words in the middle, size 16. Start with all five outlined:\nKeep it another week: top 352\nReport damage: top 408\nReturn it today: top 464\nAsk the shed a question: top 520\nBack to my loans: top 576\n\nGive each button ONE voice:\nPrimary: filled #1F4E5F, white bold words. #FFFFFF on #1F4E5F is 9.08 : 1\nSecondary: white, a thin outline #767676, words #1F1F1F. #767676 on #FFFFFF is 4.54 : 1\nQuiet: no fill and no outline, words #595959. #595959 on #FFFFFF is 7.0 : 1", note: "Only the voices change. The words, the places and the order stay, even if you would like to move them." } },
        { ex: { label: "D7.1·c · The right way down", text: "The list of loans. Its job: someone comes here to see what has to go back, and when.\n\nSeven finished blocks. Build them once, then only move them:\nThe shed has a new wheelbarrow. Come and try it (14, #595959): 24 high\nBorrow something else (a filled button, #1F4E5F, white bold words, 16): 48 high\nHand drill (18, bold), Due back in 9 days (16), on a card, #F3F3F3: 80 high\nYour loans (28, bold): 40 high\nOpen on Saturdays, 10 to 12 (14, #595959): 24 high\nStep ladder (18, bold), Due back tomorrow (16), on a card, #F3F3F3: 80 high\nFind a tool (16, #595959, in a box with a thin outline, #767676): 48 high\n\nThe first block goes at top 56. Leave 16 under every block. The seven blocks and their six gaps take 440, so they end at 496 and the rest of the page stays empty.", note: "They are listed in no order at all. Any order you can give a reason for is allowed." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"The right way down\". It passes this unit's check." },
        { beginner: { text: "Your loans, big, at the top.\nHand drill, due back in 9 days.\nStep ladder, due back tomorrow.\n█ Borrow something else █\nFind a tool.\nOpen on Saturdays.\nThe new wheelbarrow.\nEverything has the same gap, so it looks like one long list.", note: "The ladder has to go back first, so its card should come first. But you can see at once that this is the list of your loans, the loans come before the news, and one button leads: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["\"Someone comes here to…\" One definite job.", "Three voices: filled, outlined, only words.", "One filled button to a screen.", "Labels start with a verb.", "Title, fact, action, the rest.", "Sizes are real: 28, 18, 16 and 14 on a phone. Weight and grey help.", "A button sits in the thing it acts on.", "Dangerous? Apart, named, and easy to back out of."] }
      ] }
    ],
    flashcards: [
      ["Which sentence should you finish before you design a screen?", "\"Someone comes here to…\", with one definite job."],
      ["What is a primary button?", "The filled one: the action most people came to that screen to do."],
      ["How do a secondary and a quiet button differ in looks?", "A secondary button has an outline and no fill. A quiet one is only words, in a softer colour."],
      ["Why should a screen have only one primary button?", "If several shout, none leads, and it is harder to know what to do next."],
      ["In what order should a screen answer its reader?", "Where am I, what do I need to know, what can I do about it, and then everything else."],
      ["A screen has a list of loans and one Renew button under it. What is wrong?", "It doesn't say which loan it renews. Put the button inside the thing it acts on."],
      ["Text sizes on a screen are close together. What else tells a title from a detail?", "Weight and grey: titles are bold, and details are a grey that still passes 4.5 : 1."],
      ["Why is \"Return it today\" a better button label than \"OK\"?", "It says what will happen, even to someone who read nothing else."],
      ["How do you make a Delete button safe?", "Keep it away from the main button, ask first by naming the thing, and make backing out the easy choice."]
    ]
  };
  CR.lesson({ id: "D7.1", unit: "D7", title: "One screen, one main action", min: 45, skill: "a screen that shows what it is for, with one action that leads",
    studies: [
      { id: "a", t: "Eight lines, four voices", min: 14, tool: "outside",
        give: "A phone screen for a borrowed ladder, laid out, with its buttons finished and all its words the same size. The numbers are on the notes page \"Material for the studies\"", vary: "Only the STYLE of the eight lines, in " + FREE + ": title, heading, body or quiet. Save the page as a picture and add it here" },
      { id: "b", t: "Five equal buttons", min: 10, tool: "outside",
        give: "The ladder's screen again, for somebody whose ladder has broken, with five buttons that all look the same. It is on the notes page \"Material for the studies\"", vary: "Only the VOICE of each button, in " + FREE + ": primary, secondary or quiet, with one primary. Save the page as a picture and add it here" },
      { id: "c", t: "The right way down", min: 14, tool: "outside",
        give: "Seven finished blocks for the list of your loans, in a muddle, with their sizes on the notes page \"Material for the studies\"", vary: "Only the ORDER from top to bottom, in " + FREE + ". The gaps stay at 16. Write one line at the side: why the second block is second. Save the page as a picture and add it here" }
    ],
    check: { skill: "The screen's job is clear and one action leads", rows: ["In about five seconds, could a stranger say what this screen is for?", "Does one action clearly lead, and is it the right one for the job?"],
      good: "It will look plain, and two of the smaller things may be in an odd place. That is fine. Pass if the first thing you read tells you where you are and only one button is filled. Ignore how pretty it is, whether the corners match, and what happens when the list is empty: those are the next two lessons.",
      ignore: IGNORE } });

  CR.spine();
})();

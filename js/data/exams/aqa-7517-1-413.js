/* Kurenai OS — js/data/exams/aqa-7517-1-413.js
   AQA 7517 Paper 1, the full Companion (roadmap 5.8; invariant 130):
   4.13.1.1–5 (the systematic approach) and the paper's program-writing questions (P.extended).
   AUTHORED, original (see aqa-7517-2-45.js for the shape and the rules): every
   question and worked answer is written by KurenaiOS in the board's style;
   real questions are referenced by series and number only (from the index),
   and a trap that cites a series paraphrases our own examiner's-report notes
   (tools/exam-index/reports/aqa-7517-1.md). Every trace, output, count and
   number was produced by running a program before it was written.          */
(function () {
  var X = window.KOS_EXAMS = window.KOS_EXAMS || {};
  var D = X.deep = X.deep || {};
  var P = D["aqa-7517-1"] = D["aqa-7517-1"] || { leaves: {} };
  P.leaves = P.leaves || {};
  var L = P.leaves;

  /* small diagrams: boxes joined by lines (a structure chart, a data model) */
  function box(x, y, w, t, c) {
    return [{ poly: [[x - w / 2, y - 17], [x + w / 2, y - 17], [x + w / 2, y + 17], [x - w / 2, y + 17]], close: true, c: c || "accent", fill: c || "accent", alpha: 0.1, w: 1.4 },
      { text: [x, y], t: t, size: 12, pos: "c", c: "text" }];
  }
  function link(a, b) { return { line: [a, b], c: "text2", w: 1.4 }; }
  /* the "many" end of a relationship: a crow's foot drawn towards x */
  function many(x, y, dir) { return [link([x - dir * 14, y], [x, y - 9]), link([x - dir * 14, y], [x, y + 9])]; }
  function draw(w, h, parts, cap) { return { w: w, h: h, items: [].concat.apply([], parts), cap: cap }; }

  /* ================= 4.13.1.1 Analysis ================= */
  L["4.13.1.1"] = {
    archetypes: [
      { id: "cs.analysis-work", title: "What is done in the analysis stage, and what it produces", match: "analysis stage|work.*analysis",
        rules: ["Analysis finds out WHAT the system must do. HOW it will do it is design, so a screen layout or an algorithm scores nothing here.",
          "Three results to know: the problem is defined, the requirements are established, a data model is created.",
          "Name the activity AND what it finds out: \"interview the clerk to find out how bookings are taken now\".",
          "\"State\" needs the activity only. \"Explain\" needs a reason with it."],
        traps: [{ text: "Giving design work as analysis. Choosing a data structure, writing pseudo-code and drawing screens all come after the requirements are known." },
          { text: "\"Talk to the user\" is not enough on its own. Say what for: to establish the requirements, or to find the limits of the problem." }],
        variations: [
          { v: "A", t: "Pick out the analysis work", m: 3,
            q: "A vet's practice wants an appointment system. State the letters of the three tasks that belong to the analysis stage.\n\n(a) Write the pseudo-code that finds the next free slot.\n\n(b) Ask the receptionists how appointments are made now.\n\n(c) List the facts about an animal that the system must store.\n\n(d) Decide that each day's slots will be held in a two-dimensional array.\n\n(e) Enter an appointment in the past to see whether it is refused.\n\n(f) Write down that a reminder must be sent the day before each visit.",
            steps: [["(b): finding out how the work is done now, from the people who do it.", "MP1", "Interaction with the intended users"],
              ["(c): this is the start of the data model.", "MP2", "(a) and (d) are design; (e) is testing"],
              ["(f): this is a requirement. It says what the system must do, not how.", "MP3", "Requirements are established in analysis"]],
            trap: "(d) is about data, but it chooses HOW the data is held. The data model says what is stored; the data structure is design." },
          { v: "B", t: "Describe analysis work for a given client", m: 3,
            q: "A food bank wants a system to record donations and to show what is running low. Describe three pieces of work that a developer would carry out during the analysis stage.",
            steps: [["Define the problem: for example, find out what goes wrong with the present paper records and who is affected.", "MP1", "A clear statement of the problem and its limits"],
              ["Establish the requirements by talking to the volunteers: for example, how low a stock level must fall before a warning is shown.", "MP2", "A. questionnaires, observing a delivery, reading the present forms"],
              ["Create a data model: the items, donors and donations, the facts stored about each, and how they are linked.", "MP3", "A. a list of the data to be stored"]] },
          { v: "C", t: "Explain why analysis comes first", m: 3,
            q: "Two days after a sailing club asks for a race-results system, a programmer starts to write the code without any analysis. Explain three problems that this could cause.",
            steps: [["The program may solve the wrong problem, because nobody has defined it: for example, handicaps may be left out of the results.", "MP1", "The problem was not defined"],
              ["There are no agreed requirements, so there is nothing to design, test or evaluate the program against.", "MP2", "Requirements are the yardstick for the later stages"],
              ["Data may be missing or stored in the wrong form, and changing it late means rewriting code that already uses it.", "MP3", "No data model; A. late changes cost more"]],
            trap: "Three marks means three different problems. \"It might be wrong\" said three ways scores once." },
          { v: "D", t: "Name the document from its contents", m: 3,
            q: "Three pages from a project folder are described below. State which result of analysis each page is.\n\n(i) \"Each hive has a number, a location and the date it was last opened. Each inspection belongs to one hive.\"\n\n(ii) \"The beekeepers lose track of which hives have been treated, because the notes are kept in three different vans.\"\n\n(iii) \"The system must list every hive that has not been opened for 14 days.\"",
            steps: [["(i) The data model: the things, the facts about each and the link between them.", "MP1", "Hive, inspection, and how they are joined"],
              ["(ii) The definition of the problem.", "MP2", "What is wrong now, and for whom"],
              ["(iii) A requirement (part of the requirements specification).", "MP3", "\"Must\", with a number that can be checked"]] }
        ] },
      { id: "cs.requirements", title: "Establish requirements: choose the method, then write them", match: "requirement",
        rules: ["Requirements come from the intended users. Say who is asked and how.",
          "Match the method to the need: many people, a questionnaire; one expert, an interview; what really happens, observation; existing rules and forms, documents.",
          "A good requirement can be tested. Give it a number, a limit or a result that can be seen.",
          "Say what the system must do and leave out how. \"Use a hash table\" is not a requirement.",
          "A prototype gives users something to react to, so it uncovers requirements they did not think to mention."],
        traps: [{ text: "\"The system must be fast\" and \"easy to use\" cannot be passed or failed. Say how fast, for what amount of data, or what a new user can do without help." }],
        variations: [
          { v: "A", t: "Choose how to find out", m: 3,
            q: "A ferry company is replacing its boarding system. State the most suitable method for finding out each of these, with a reason:\n\n(i) what 2,000 regular passengers dislike about the present system;\n\n(ii) the order in which the crew really load the cars on a busy day;\n\n(iii) the safety limits on weight that already apply to each deck.",
            steps: [["(i) A questionnaire: it reaches a large number of people quickly and the answers can be counted.", "MP1", "Method and reason needed; interviewing 2,000 people takes too long"],
              ["(ii) Observation: it shows what is actually done, which may differ from what the crew say they do.", "MP2", "A. watching a loading"],
              ["(iii) Reading the existing documents, such as the ship's safety manual: the limits are already written down exactly.", "MP3", "A. an interview with the safety officer, with a reason"]] },
          { v: "B", t: "Make vague wishes testable", m: 3,
            q: "The owner of a pottery studio says: \"The kiln booking system must be quick, it must not let people overbook, and it must be clear.\" Rewrite this as three requirements that could each be tested.",
            steps: [["Quick: \"The bookings for any day are shown within 2 seconds when a year of bookings is stored.\"", "MP1", "A time AND the amount of data; A. any sensible limit"],
              ["Overbook: \"A booking is refused, with a message, when the 12 shelves of the kiln are already taken for that firing.\"", "MP2", "The condition and what the system does"],
              ["Clear: \"A new member can book a shelf without help in under one minute.\"", "MP3", "Something a tester could watch and time"]],
            trap: "Swapping one vague word for another (\"responsive\" for \"quick\") earns nothing." },
          { v: "C", t: "Judge a list of requirements", m: 4,
            q: "These lines come from a requirements specification for a school's lost-property system. State which TWO lines are not suitable as requirements, and explain why for each.\n\n(1) An item can be found by its colour or by the date it was handed in.\n\n(2) Items are stored in a linked list ordered by date.\n\n(3) The system works well.\n\n(4) An item not claimed after 60 days is marked for charity.",
            steps: [["Line 2 is not suitable.", "MP1", "Identify it"],
              ["It says how the data will be held, which is a design decision, not what the users need.", "MP2", "What versus how"],
              ["Line 3 is not suitable.", "MP3", "Identify it"],
              ["It cannot be tested: there is no measure of \"well\".", "MP4", "Lines 1 and 4 could each be passed or failed"]] },
          { v: "D", t: "Use a prototype to clarify", m: 3,
            q: "A museum wants an audio guide for visitors with little or no sight. The curators find it hard to say exactly what they need. Explain how a prototype could help to establish the requirements.",
            steps: [["The developer quickly builds a simple working version of part of the guide, such as one room.", "MP1", "What the prototype is"],
              ["Visitors with sight loss, the intended users, try it and say what is missing or difficult: perhaps that the guide must repeat a description when asked.", "MP2", "Real users react to something they can use"],
              ["The requirements are changed or added to, and the cycle repeats until they are agreed.", "MP3", "Iterative: feedback feeds back into analysis"]],
            trap: "The prototype is for learning. Saying only that it \"is an early version\" does not explain how it helps." }
        ] },
      { id: "cs.data-model-build", title: "Build a data model by abstraction", match: "data model|abstraction to model",
        rules: ["Abstraction: keep the facts the problem needs and leave out the rest.",
          "Test every fact against the requirements. If no requirement uses it, leave it out.",
          "A data model names the things, the facts about each one with their types, and the links between them.",
          "Say a link in both directions: \"one holder has many plots, and each plot has one holder\"."],
        traps: [{ text: "Leaving something out \"because it is not important\". Say what it does not affect: \"it makes no difference to which day a volunteer can work\"." }],
        variations: [
          { v: "A", t: "Decide what to keep", m: 4,
            ctx: "A program will plan which volunteer at a rescue centre walks which dog. A dog must go to a volunteer who is strong enough and free that day.",
            q: "The developer has these facts about each volunteer: name, days free, favourite film, heaviest dog they can manage (kg), height, date they joined. State the three facts that the model needs, with the reason for each, and explain why the others are left out.",
            steps: [["Days free: the plan can only use volunteers who are there that day.", "MP1", "Fact and reason"],
              ["Heaviest dog they can manage: it is compared with the weight of the dog.", "MP2", "Fact and reason"],
              ["Name: the plan must say who is to walk each dog.", "MP3", "A. an ID, which would be better if names repeat"],
              ["The film, the height and the joining date do not affect which walks a volunteer can do, so abstraction removes them.", "MP4", "They change nothing in the plan"]] },
          { v: "B", t: "Give each attribute a type", m: 4,
            q: "A row of parcel lockers is to be controlled by a program. Each locker has a number, a size (small, medium or large) and may or may not hold a parcel. The program must also work out how long a parcel has been waiting. State four attributes for a locker and a suitable data type for each.",
            steps: [["Locker number: integer.", "MP1", "A. string, if numbers can contain letters"],
              ["Size: a character or string, such as \"S\", \"M\" or \"L\".", "MP2", "A. an enumerated (user-defined) type"],
              ["Occupied: Boolean.", "MP3", "Only two states"],
              ["Time the parcel was put in: date/time.", "MP4", "The waiting time is worked out from it, so it is not stored: it would be out of date at once"]] },
          { v: "C", t: "Identify the things and the links", m: 4,
            q: "An allotment society rents out plots. A plot has one holder at a time, and some people hold two or three plots. Each plot is inspected several times a year; an inspection is of one plot and has a date and a score. State three things (entities) that the data model needs, and describe the relationship between each pair that is directly linked.",
            steps: [["Holder and Plot.", "MP1", "Two of the entities"],
              ["Inspection.", "MP2", "It has facts of its own: a date and a score"],
              ["One holder has many plots; each plot has one holder (one-to-many).", "MP3", "Both directions"],
              ["One plot has many inspections; each inspection is of one plot (one-to-many).", "MP4", "Holder and Inspection are linked only through Plot",
                draw(460, 60, [box(70, 30, 110, "Holder"), box(230, 30, 110, "Plot"), box(390, 30, 110, "Inspection"), link([125, 30], [175, 30]), link([285, 30], [335, 30]), many(175, 30, 1), many(335, 30, 1)], "The data model. The crow's foot is at the \"many\" end.")]],
            trap: "The date and the score are facts about an inspection. They are not entities." },
          { v: "D", t: "Abstraction in a simulation", m: 3,
            q: "A program simulates the queues at a supermarket's tills so that the manager can decide how many tills to open. State one detail of a real customer that the model should keep and one that it should ignore, and explain how the choice was made.",
            steps: [["Keep the number of items in the basket (or the time of arrival).", "MP1", "It decides how long the customer spends at a till"],
              ["Ignore the customer's clothes, or which brands they buy.", "MP2", "Any detail that does not change the time taken"],
              ["The purpose decides: a detail is kept only if it affects the length of the queues.", "MP3", "Abstraction is always for a purpose"]] }
        ] }
    ],
    practice: [
      [1, 2, "State two results that the analysis stage of a software project should produce.", ["A definition of the problem (1)", "The requirements of the system / a requirements specification / a data model (1)", "Any two of the three. R. anything from design, such as pseudo-code or screen layouts"], { arch: "cs.analysis-work" }],
      [1, 2, "State two ways in which a developer could find out what the intended users of a new system need.", ["Interviews (1)", "Questionnaires / observation / reading existing documents / feedback on a prototype (1)", "Max 2. NE. \"research\""], { arch: "cs.requirements" }],
      [1, 1, "Explain what is meant by abstraction when a data model is created.", ["Only the details that matter to the problem are kept / unnecessary detail is left out (1)"], { arch: "cs.data-model-build" }],
      [2, 3, "A hospital radio station wants a system for listeners' song requests. Write three requirements for the system. Each must be one that could be tested.", ["One mark for each requirement that states something the system does and gives a result or a limit that can be checked, for example:", "A request stores the song, the ward and the time it was made (1)", "The same song is refused if it was played in the last 2 hours (1)", "The next request is shown within 1 second of a song ending (1)", "R. requirements that cannot be tested, such as \"it must be simple\""], { arch: "cs.requirements" }],
      [2, 3, "A model of a roundabout is used to predict how long drivers will wait. For each of these, state whether the model should include it and why: (i) the number of lanes, (ii) the colour of the cars, (iii) the number of cars arriving each minute.", ["(i) Include: more lanes let more cars through at once (1)", "(ii) Leave out: colour has no effect on waiting time (1)", "(iii) Include: the more that arrive, the longer the wait (1)"], { arch: "cs.data-model-build" }],
      [2, 2, "A developer interviews only the manager of a call centre and not the people who answer the calls. Explain why the requirements may be incomplete.", ["The people who answer the calls are intended users too, and know how the work is really done (1)", "so needs the manager does not know about will be missed, and found only when the system is used (1)"], { arch: "cs.requirements" }],
      [2, 2, "\"The timetable will be held as an array of records\" appears in the analysis section of a project report. Explain why it is in the wrong section.", ["It decides how the data will be held (1)", "which is design; analysis says only what data is needed and what the system must do (1)"], { arch: "cs.analysis-work" }],
      [3, 4, "A repair café mends people's broken items. Each visit is recorded: the owner, the item, the fault and the volunteer who mended it. An owner may bring many items and a volunteer mends many. State three entities for a data model, two attributes for one of them, and the relationship between two of them.", ["Any two of: Owner, Item, Volunteer (1)", "A third entity from the list; A. Visit or Repair (1)", "Two suitable attributes of one entity, e.g. Item: description, fault (1)", "A correct relationship, e.g. one owner to many items (1)"], { arch: "cs.data-model-build" }],
      [3, 4, "A council will replace its system for reporting potholes. It plans to write a full requirements specification first and then to show residents nothing until the system is finished. Explain two problems with this plan and describe how a prototyping approach would deal with them.", ["A misunderstood requirement is not found until the end (1)", "Residents may not know what they want until they see something working (1)", "With prototyping, a simple version is shown to residents early (1)", "and their feedback is used to correct the requirements before the next version is built (1)"], { arch: "cs.requirements" }]
    ]
  };

  /* ================= 4.13.1.2 Design ================= */
  var CAKES = draw(560, 196, [
    box(280, 24, 130, "Cake orders", "accent2"),
    box(90, 96, 120, "Plan baking"), box(280, 96, 120, "Take order"), box(470, 96, 120, "Print slip"),
    box(80, 170, 120, "Sort orders", "good"), box(225, 170, 120, "Check date", "good"), box(390, 170, 120, "Cost of cake", "good"),
    link([280, 41], [90, 79]), link([280, 41], [280, 79]), link([280, 41], [470, 79]),
    link([90, 113], [80, 153]), link([280, 113], [225, 153]), link([280, 113], [390, 153]), link([470, 113], [390, 153])
  ], "A hierarchy chart. A line joins a module to each module that it calls, below it.");
  L["4.13.1.2"] = {
    archetypes: [
      { id: "cs.design-work", title: "What is planned in the design stage", match: "design stage|work.*design",
        rules: ["Four things are designed: the data structures, the algorithms, the modular structure and the human user interface.",
          "Tie each one to the system in the question: not \"data structures\", but \"an array of 24 records, one for each locker\".",
          "Design turns WHAT (the requirements) into HOW (a plan). Writing the code comes after it.",
          "Justify a choice with something the system has to do, never with \"it is efficient\" alone."],
        traps: [{ text: "Listing the four headings with no detail when the question describes a system. A described system wants decisions about THAT system." },
          { text: "Giving \"interview the users\" or \"write the code\" as design. The first is analysis and the second is implementation." }],
        variations: [
          { v: "A", t: "Say what is designed for a given system", m: 4,
            q: "The requirements for a car park's payment machine have been agreed. Describe four things that should be planned in the design stage, each for this system.",
            steps: [["Data structures: for example, a record for each stay, holding the registration number and the time of arrival.", "MP1", "How the data model will be held"],
              ["Algorithms: for example, how the charge is worked out from the length of the stay.", "MP2", "A. pseudo-code or a flowchart, for a named process"],
              ["Modular structure: for example, separate subroutines to read the registration number, work out the charge and take the payment.", "MP3", "How the solution divides"],
              ["User interface: for example, large buttons and a screen that shows the charge before payment is asked for.", "MP4", "What the user sees and does"]] },
          { v: "B", t: "Put tasks into stages", m: 4,
            q: "A company is developing a cycle-hire app. State the stage of development (analysis, design, implementation or testing) to which each task belongs.\n\n(i) Sketching the screen that shows the nearest bikes.\n\n(ii) Entering the code of a bike that does not exist.\n\n(iii) Turning the pseudo-code for the fare into C#.\n\n(iv) Asking riders how they find a bike at present.",
            steps: [["(i) Design.", "MP1", "The user interface is planned"], ["(ii) Testing.", "MP2", "Erroneous data"],
              ["(iii) Implementation.", "MP3", "The algorithm already exists; it is being coded"], ["(iv) Analysis.", "MP4", "Finding requirements from the users"]] },
          { v: "C", t: "Turn requirements into data structures", m: 4,
            q: "The requirements for a drawing app include these: (i) the user can undo changes, the most recent first; (ii) the picture is 64 pixels by 64 pixels, and any pixel can be changed. State a suitable data structure for each, and justify each choice.",
            steps: [["(i) A stack.", "MP1", "Names the structure"],
              ["The last change made is the first to be undone: last in, first out.", "MP2", "The reason comes from the requirement"],
              ["(ii) A two-dimensional array of 64 by 64 elements.", "MP3", "Names the structure"],
              ["The size is fixed and any pixel is reached directly from its row and column.", "MP4", "The reason comes from the requirement"]] },
          { v: "D", t: "Design for the people who will use it", m: 3,
            q: "A ticket machine will stand outdoors at a tram stop used by many tourists. Describe three features that should be designed into its user interface, giving a reason for each.",
            steps: [["A choice of language on the first screen, because many users will not read English.", "MP1", "Feature and reason together"],
              ["Large buttons and strong contrast, because the screen is read in bright sun and used in a hurry or in gloves.", "MP2", "The place matters"],
              ["Only choices that are possible can be pressed, such as today's fares, so that mistakes cannot be entered.", "MP3", "A. a clear Back or Cancel button, with a reason"]],
            trap: "A feature with no reason scores nothing here: the question asks for both." }
        ] },
      { id: "cs.module-interface", title: "Split a solution into modules and document each interface", match: "modul|hierarchy chart|structure chart",
        rules: ["One module, one job. If its description needs \"and\", think about splitting it.",
          "An interface is what a caller must know: the name, the parameters and their types, the type of the value returned, and what it does. Not how it works.",
          "Pass data in by parameters and out by the return value, not through global variables.",
          "On a hierarchy chart each module calls the modules joined below it.",
          "Benefits need a because: \"each module can be tested alone, because it depends only on its parameters\"."],
        traps: [{ text: "Printing inside a module that is meant to return a value. The caller cannot use what has been printed." }],
        variations: [
          { v: "A", t: "Read a hierarchy chart", m: 3, fig: CAKES,
            q: "The hierarchy chart shows the design of a program for a baker. (i) State the modules that Take order calls. (ii) The way that prices are worked out is going to change. State the ONE module that must be rewritten, and the modules that call it. (iii) State a module that can be written and tested before any other, and why.",
            steps: [["(i) Check date and Cost of cake.", "MP1", "Both are needed"],
              ["(ii) Only Cost of cake is rewritten. Take order and Print slip call it, and need no change if its interface stays the same.", "MP2", "The module and both callers"],
              ["(iii) Any one of Sort orders, Check date or Cost of cake: it calls no other module.", "MP3", "The bottom of the chart depends on nothing"]] },
          { v: "B", t: "Document an interface", m: 4,
            q: "A car park charges by the length of the stay, and members pay half price. A module works out the charge, in pence, for one stay. Write the documented interface of this module: its name, parameters, returned value and purpose.",
            steps: [["A meaningful name, such as `CostOfStay`.", "MP1", "Says what it gives back"],
              ["Parameters: `minutes` (integer) and `isMember` (Boolean).", "MP2", "Both, with types"],
              ["Returns an integer: the charge in pence.", "MP3", "The type and the unit"],
              ["Purpose: gives the charge for one stay of the given length, halved for a member. It does not output anything.\n\n`static int CostOfStay(int minutes, bool isMember)`", "MP4", "What it does, not how"]] },
          { v: "C", t: "Improve a badly designed module", m: 4,
            code: ["static int total = 0;", "", "static void AddSale()", "{", "    Console.Write(\"Price in pence: \");", "    int price = Convert.ToInt32(Console.ReadLine());", "    total = total + price;", "    if (total > 10000) Console.WriteLine(\"Bank the cash\");", "}"],
            q: "Explain two weaknesses in the design of the module `AddSale`, and write the header of an improved module that only works out the new total.",
            steps: [["It changes `total`, a global variable, so it depends on something outside itself and any other part of the program could change the value too.", "MP1", "Line 7; high coupling"],
              ["It does three jobs: it reads the price, adds it and decides when to bank the cash.", "MP2", "Low cohesion; it cannot be tested or reused without typing at the keyboard"],
              ["Both values that it needs become parameters: `(int total, int price)`.", "MP3", "Data comes in through the interface"],
              ["It returns the new total instead of storing it.\n\n`static int AddSale(int total, int price)`", "MP4", "The return type is `int`, not `void`"]] },
          { v: "D", t: "Why clear interfaces help a team", m: 3,
            q: "Asha will write the module that finds a bus's next stop. Ben will write the module that shows it on the sign. The interface of Asha's module is agreed and written down first. Explain how this lets them work at the same time.",
            steps: [["Ben knows the module's name, its parameters and what it returns, so he can write the calls to it before it exists.", "MP1", "The interface is all that a caller needs"],
              ["He can test his own part with a temporary version that always returns the same stop.", "MP2", "A stub; A. a dummy module"],
              ["Asha can choose or change how her module works, and Ben's code still works as long as the interface is the same.", "MP3", "The implementation is hidden"]] }
        ] },
      { id: "cs.prototyping", title: "Prototyping and an agile approach", match: "prototyp|agile|iterative (process|approach|design)",
        rules: ["A prototype is an early working model, made to find something out: what the users want, or whether an idea works.",
          "Agile means short cycles. Each one has a little design, code, testing and feedback, and ends with something that works.",
          "Every answer needs the loop: show it, get feedback, change the design, repeat.",
          "It suits requirements that are unclear or likely to change. Fixed, well-understood requirements can be designed once in full."],
        traps: [{ text: "Saying that a prototype \"tests the program\". It tests the idea. The finished system still has to be tested." }],
        variations: [
          { v: "A", t: "Explain a prototype's part in design", m: 3,
            q: "A developer makes a prototype of the main screen of a recipe app. The buttons work but the recipes are invented. Explain how the prototype is used in the design stage.",
            steps: [["Users try the prototype and say what is confusing or missing.", "MP1", "Feedback on something real"],
              ["The design of the screen is changed because of what they say.", "MP2", "The prototype changes the design"],
              ["The new version is shown again, and this repeats until the design is agreed, before time is spent on the full program.", "MP3", "Iterative; a change is cheap at this point"]] },
          { v: "B", t: "Compare the two ways of working", m: 4,
            q: "Compare an agile approach with completing each stage of development once, in order. Refer to when users see the software and to what happens when a requirement changes.",
            steps: [["Agile: users see a working part of the software at the end of every short cycle.", "MP1", "When users see it"],
              ["In order: users see the software only near the end, when it is complete.", "MP2", "The matching point for the other approach"],
              ["Agile: a changed requirement is planned into a later cycle.", "MP3", "Change is expected"],
              ["In order: a changed requirement means going back through stages that were finished, which is slow and costly.", "MP4", "Change late in the project"]],
            trap: "Compare means both sides of each point. Four facts about agile alone score at most 2." },
          { v: "C", t: "Choose the approach", m: 4,
            q: "State which approach, agile or one stage after another, suits each project better, and justify each choice.\n\nProject 1: software that controls a railway crossing, for which the rules are fixed by law.\n\nProject 2: an app to help new students make friends; nobody is sure what students want from it.",
            steps: [["Project 1: one stage after another.", "MP1", ""],
              ["The requirements are complete and will not change, and the whole design must be checked for safety before it is used.", "MP2", "The reason comes from the project"],
              ["Project 2: agile, with prototypes.", "MP3", ""],
              ["The requirements are unclear, so early versions and feedback are needed to discover them.", "MP4", "The reason comes from the project"]] },
          { v: "D", t: "Act on the feedback", m: 3,
            ctx: "Users have tried the first prototype of a plant-watering reminder app. This is what they said.\n\n| User | Comment |\n|---|---|\n| 1 | I water the ferns twice as often in summer. |\n| 2 | I pressed Delete by mistake and lost a plant. |\n| 3 | The list is easy to read. |",
            q: "State what the developer should change because of the feedback, and explain what the developer should do after making the changes.",
            steps: [["User 1: a new requirement. The data stored for a plant must hold different gaps between waterings for different times of the year.", "MP1", "The feedback goes back to the requirements and the data model"],
              ["User 2: change the interface so that Delete asks for confirmation, or can be undone.", "MP2", "A change to the interface design; user 3's comment needs no change"],
              ["Show the new version to the users again and collect more feedback.", "MP3", "The cycle repeats"]] }
        ] }
    ],
    practice: [
      [1, 2, "State two things, other than algorithms, that should be planned in the design stage.", ["Data structures (1)", "The modular structure / the user interface (1)", "Any two different ones. A. a test plan"], { arch: "cs.design-work" }],
      [1, 1, "State what is shown by the lines on a hierarchy chart.", ["Which modules each module calls / is made up of (1)"], { arch: "cs.module-interface" }],
      [1, 2, "State what is meant by a prototype and give one reason for making one.", ["An early working model of all or part of a system (1)", "To get feedback from users / to clarify the requirements / to try out an idea (1)"], { arch: "cs.prototyping" }],
      [2, 3, "A module decides whether a rider is tall enough for a fairground ride. Different rides have different minimum heights. State a suitable name for the module, its parameters with their types, and the type of value it returns.", ["A meaningful name, e.g. `CanRide` (1)", "Two parameters, the rider's height and the ride's minimum height, both integers or both real numbers (1)", "Returns a Boolean (1)", "R. a minimum height fixed inside the module"], { arch: "cs.module-interface" }],
      [2, 2, "Refer to the hierarchy chart in the figure. State the modules that would have to be checked again if the interface of Check date changed, and explain why.", ["Take order (1)", "It is the only module that calls Check date, so its call must match the new interface (1)"], { arch: "cs.module-interface", fig: CAKES }],
      [2, 3, "A taxi firm's booking program will be used by one operator with a keyboard, who handles a call every 20 seconds. Describe three features of a suitable user interface.", ["Everything for one booking is on a single screen (1)", "Keyboard shortcuts, so that the operator need not reach for a mouse (1)", "The caller's earlier addresses are suggested as they are typed (1)", "A. other features that save time or prevent mistakes, each clearly suited to this use"], { arch: "cs.design-work" }],
      [2, 2, "Explain why a change to a design costs less than the same change made after the code has been written.", ["Only the plan has to be altered, not code that has already been written and tested (1)", "Other modules may depend on the code, so they would need changing and testing again (1)"], { arch: "cs.design-work" }],
      [3, 4, "A program for a snooker club books tables, takes payments and prints a list of each day's bookings. Describe a suitable modular structure for the program and explain two benefits of designing it in this way.", ["At least three modules, each with one job, e.g. book a table, take a payment, print the day's list (1)", "A module that more than one of them uses, e.g. find the bookings for a date (1)", "Each module can be tested on its own, so an error is easier to find (1)", "One module can be changed or rewritten without affecting the others, if its interface is the same / different people can write modules at the same time (1)"], { arch: "cs.module-interface" }],
      [3, 4, "A developer says: \"We are agile, so we do not design anything. We just write code and see what users think.\" Explain two reasons why this is a poor approach, and describe how design fits into an agile project.", ["Without a planned modular structure the code is hard to change, and agile projects change often (1)", "Without planned data structures, new features may not fit the way the data is held (1)", "In agile, each short cycle includes some design for the features about to be built (1)", "and the design is revised after users' feedback on that cycle (1)"], { arch: "cs.prototyping" }]
    ]
  };

})();

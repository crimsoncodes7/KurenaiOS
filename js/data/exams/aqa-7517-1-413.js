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

})();

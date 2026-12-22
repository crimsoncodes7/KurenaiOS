/* Kurenai OS — js/data/exams/ocr-f201-d.js
   OCR IT F201, the exhaustive Companion: Topic Areas 3 and 4, AI and machine learning, UK GDPR and ethics (F201.3.1, 4.1, 4.2).
   AUTHORED, original (see aqa-7517-2-45.js for the shape and the rules). */
(function () {
  var X = window.KOS_EXAMS = window.KOS_EXAMS || {};
  var D = X.deep = X.deep || {};
  var P = D["ocr-f201"] = D["ocr-f201"] || { leaves: {} };
  P.partial = true;   /* until every leaf is written: the wiring step takes this line out */
  var L = P.leaves;

  /* a drawn decision tree: the first test, a test on each side, four leaves */
  function tree(root, left, right, leaves, cap) {
    var it = [{ node: "R", at: [270, 30], t: root, shape: "box", w: 210, h: 32 },
      { node: "A", at: [135, 115], t: left, shape: "box", w: 210, h: 32 }, { node: "B", at: [405, 115], t: right, shape: "box", w: 210, h: 32 },
      { edge: ["R", "A"], label: "Yes" }, { edge: ["R", "B"], label: "No" }];
    leaves.forEach(function (t, i) {
      it.push({ node: "L" + i, at: [68 + i * 135, 205], t: t, shape: "round", w: 122, h: 32 });
      it.push({ edge: [i < 2 ? "A" : "B", "L" + i], label: i % 2 ? "No" : "Yes" });
    });
    return { w: 540, h: 230, items: it, cap: cap };
  }

  /* ================= F201.3.1 AI and machine learning ================= */
  L["F201.3.1"] = {
    archetypes: [{
      id: "it.ai-in-data-science", title: "Say what AI is, and what it does with an organisation's data",
      rules: ["Define AI by the task: a computer system doing work that would normally need human intelligence, such as recognising patterns, understanding language, predicting or deciding.",
        "Developing AI has an order: define the problem, collect and prepare the data, choose an algorithm, train it, test it on unseen data, deploy and monitor it.",
        "For a use, say what the AI does with the data (recommends, classifies, forecasts, groups, spots the unusual), then what the organisation does with the result.",
        "A benefit or a limitation earns its second mark only when it says what happens to THIS organisation."],
      traps: [{ text: "'A computer that thinks like a human' is not a definition. Say it does tasks that normally need human intelligence, and that it learns from data." },
        { text: "AI finds correlation, not cause. Two things that move together in the data do not prove that one causes the other." },
        { text: "The history of AI is outside the specification. A date or a pioneer's name earns nothing." }],
      variations: [
        { v: "A", t: "Describe what AI is", m: 2, ctx: "Larkfield Hospitals plans to use artificial intelligence (AI) to read chest scans.",
          q: "Describe what is meant by artificial intelligence (AI).",
          steps: [["A computer system that carries out tasks that would normally need human intelligence…", "MP1", "The feature. Recognising patterns, understanding language, predicting or deciding are all accepted as the task."],
            ["…such as recognising a pattern in a scan, and it improves as it is given more data.", "MP2", "The detail. A task named from the scenario or 'learns from data' both score."]],
          trap: "'A robot' or 'a very clever computer' says nothing about what the system does, so it scores 0." },
        { v: "B", t: "Stages in developing an AI", m: 3, ctx: "Kestrel Broadcasting wants an AI that predicts how many people will watch each programme. It has defined the problem and collected five years of viewing data.",
          q: "Describe three stages Kestrel must complete before the AI can be put into use.",
          steps: [["Prepare the data: clean it, bring the sources together and label it with the viewing figures.", "MP1", "The stage and what is done in it. 'Prepare' alone is too thin for Describe."],
            ["Train: a chosen algorithm learns the patterns in a training set, e.g. how the day and the type of programme affect the audience.", "MP2", "Also accept choosing an algorithm that suits labelled data as a stage."],
            ["Test: check the AI's predictions against data it has never seen, to measure how accurate it is.", "MP3", "Unseen data is the point of this stage."]],
          trap: "Monitoring and retraining come AFTER it is in use. The question stops before that." },
        { v: "C", t: "How AI could be used", m: 2, ctx: "Tidewell Water has flow sensors on 9,000 km of pipe. Each sends a reading every five minutes.",
          q: "Explain how Tidewell could use AI to find leaks.",
          steps: [["AI could learn the normal pattern of flow in each pipe and flag any reading that does not fit it (anomaly detection).", "MP1", "What the AI does with the data."],
            ["So engineers are sent to the right pipe while the leak is small, and Tidewell loses less water.", "MP2", "What Tidewell gains. 'It is quicker' alone is not enough."]] },
        { v: "D", t: "One benefit and one limitation", m: 4, ctx: "Ferris & Cole Insurance receives 6,000 claims a week, with forms, photographs and letters. It wants AI to sort them into 'pay', 'check' and 'likely fraud'.",
          q: "Explain one benefit and one limitation to Ferris & Cole of using AI to sort its claims.",
          steps: [["Benefit: AI can analyse all 6,000 claims in far less time than staff could…", "MP1", "The benefit."],
            ["…so honest customers are paid sooner and staff spend their time on the claims that need checking.", "MP2", "The benefit applied to an insurer."],
            ["Limitation: the AI is only as good as its training data, so biased or poor past records give wrong results…", "MP3", "The limitation. Cost, black-box decisions and privacy are also accepted."],
            ["…so genuine claims could be marked 'likely fraud', which leads to complaints and lost customers.", "MP4", "The limitation applied to an insurer."]],
          trap: "Label the two halves. A limitation written under 'Benefit' is not moved across for you." },
        { v: "E", t: "Why an AI must be monitored", m: 2, ctx: "Bramble Toys trained an AI on sales from 2019 to 2023 to forecast which toys to order. Its forecasts have become less accurate each year.",
          q: "Explain why Bramble Toys needs to keep monitoring and retraining the AI.",
          steps: [["Customers' behaviour changes, so the patterns the AI learned from old sales no longer match what people buy (the model goes stale).", "MP1", "The cause."],
            ["Retraining on recent sales keeps the forecasts accurate, so Bramble does not order toys that will not sell.", "MP2", "The consequence for the retailer."]] }
      ]
    }, {
      id: "it.machine-learning-basics", title: "Explain what machine learning is and how an algorithm learns",
      rules: ["Machine learning is the branch of AI that learns patterns from data, without being programmed with the rules.",
        "Look at the data first. Every record has a known answer: supervised. No answers given: unsupervised.",
        "Use the words exactly: features are the inputs, the label is the known answer, the model is what training produces.",
        "Judge a model on test data it has never seen, not on the data it was trained on."],
      traps: [{ text: "'Machine learning follows rules written by a programmer' is the opposite of the definition: it learns the rules from the data." },
        { text: "'Unsupervised' does not mean that no person is involved. It means the data has no labels." },
        { text: "More data is only better if it is accurate and represents everyone. More biased data is more bias." }],
      variations: [
        { v: "A", t: "Supervised or unsupervised?", m: 2, ctx: "Two teams at Swiftlink Mobile use machine learning.\n- Team 1 has 200,000 past calls, each marked 'complaint' or 'not a complaint'.\n- Team 2 has the app activity of 4 million customers and no categories for them.",
          q: "State the kind of machine learning each team would use.",
          steps: [["Team 1: supervised learning.", "MP1", "Each call carries the right answer, so the data is labelled. The reason is not needed for State."],
            ["Team 2: unsupervised learning.", "MP2", "There are no labels to learn from, only structure to find."]] },
        { v: "B", t: "Machine learning against a programmed rule", m: 2, ctx: "Swiftlink Mobile blocks nuisance texts. Its old system blocked any text containing a word from a list that staff typed in. Its new system uses machine learning.",
          q: "Explain one difference between the old system and the machine learning system.",
          steps: [["The old system follows rules written by staff; the machine learning system learns what a nuisance text looks like from past examples.", "MP1", "Both sides of the difference are needed for the mark."],
            ["So Swiftlink can block new kinds of nuisance text without staff having to think of every word.", "MP2", "The consequence for the company. Also accept: it improves as it is given more texts."]] },
        { v: "C", t: "Features and label", m: 3, ctx: "Northgate College wants to predict which students will leave their course early. It has records of past students: attendance, distance from home, average mark, and whether they left early.",
          q: "Identify the label and two features in Northgate's data.",
          steps: [["Label: whether the student left early.", "MP1", "The known answer the algorithm learns to predict."],
            ["Feature: attendance.", "MP2", "Any two of attendance, distance from home and average mark."],
            ["Feature: average mark.", "MP3", "The second feature. Naming the label as a feature does not score."]] },
        { v: "D", t: "Good on old data, poor on new", m: 2, ctx: "Orwin Castings trains a model to predict which machines will break down. It is right for 98% of the training records but only 57% of new ones.",
          q: "Explain what has gone wrong with Orwin's model.",
          steps: [["The model has overfitted: it has learned its training data too closely, including the noise.", "MP1", "The term or the description scores."],
            ["So it fails on new machine records, and Orwin could service machines that are sound and miss ones about to fail.", "MP2", "The consequence for the manufacturer."]],
          trap: "'It needs more training' misses the point: it has learned the training records too well." },
        { v: "E", t: "How a supervised algorithm is used", m: 4, ctx: "Penhallow Bank wants to sort customers' messages into 'urgent' and 'not urgent' with a supervised machine learning algorithm.",
          q: "Describe how Penhallow would use the algorithm to do this.",
          steps: [["Collect past messages that staff have already labelled 'urgent' or 'not urgent'.", "MP1", "Labelled training data."],
            ["Train the algorithm on them, so it finds the patterns that separate the two groups.", "MP2", "Learning from features such as words used or time sent."],
            ["Test the model on labelled messages it has not seen, to check its accuracy.", "MP3", "Held-back test data."],
            ["Give the model each new message; it predicts a label, and urgent ones go to the front of the queue.", "MP4", "The model in use on new cases."]] }
      ]
    }, {
      id: "it.decision-tree", title: "Use, describe or judge a decision tree",
      rules: ["Use its own words: root node (first test), branches (answers), leaf node (the prediction).",
        "Follow one route only, from the root to one leaf. The route is the explanation.",
        "Its great benefit is that it can be explained; its great weaknesses are overfitting and being unstable.",
        "It is supervised: it learns from labelled past records."],
      traps: [{ text: "The prediction is at the leaf, not at the root. The root is only the first test." },
        { text: "'It is accurate' is not the benefit to give. A single tree is usually less accurate than a random forest; its strength is that people can read it." }],
      variations: [
        { v: "A", t: "Follow the tree", m: 2, ctx: "Larkfield Hospitals uses this decision tree to predict which patients will miss an appointment.\n- Patient R has missed an appointment before and has replied to the reminder.\n- Patient S has never missed one and booked 11 weeks ago.",
          fig: tree("Missed one before?", "Replied to the reminder?", "Booked over 8 weeks ago?", ["likely to attend", "likely to miss", "likely to miss", "likely to attend"], "Larkfield's decision tree. The leaves say whether a patient is likely to attend or to miss the appointment."),
          q: "Use the decision tree to state the prediction for each patient.",
          steps: [["Patient R: likely to attend.", "MP1", "Missed one before: Yes. Replied to the reminder: Yes."],
            ["Patient S: likely to miss.", "MP2", "Missed one before: No. Booked over 8 weeks ago: Yes."]],
          trap: "Start at the root every time. Patient S never reaches the test about the reminder." },
        { v: "B", t: "Name the parts", m: 3, ctx: "In a decision tree that predicts whether a machine at Orwin Castings will fail, the first test is 'Over 80 °C?'. Its answers are 'Yes' and 'No'. One route ends at 'likely to fail'.",
          q: "State the name of the part of the decision tree that is (a) the test 'Over 80 °C?', (b) the answer 'Yes', (c) 'likely to fail'.",
          steps: [["(a) Root node.", "MP1", "The first test. 'Node' alone is not precise enough."],
            ["(b) Branch.", "MP2", "One answer to a test."],
            ["(c) Leaf node.", "MP3", "The end of a route. Accept 'leaf'."]] },
        { v: "C", t: "How a tree is built", m: 2, ctx: "Kestrel Broadcasting trains a decision tree on past subscribers, each labelled 'renewed' or 'did not renew'.",
          q: "Describe how the decision tree is built from this data.",
          steps: [["At the first node the algorithm chooses the test that best separates subscribers who renewed from those who did not.", "MP1", "Choosing the best split."],
            ["It repeats this on each branch until the routes end at leaves that give a prediction.", "MP2", "Repeating down to the leaves."]] },
        { v: "D", t: "One benefit to an organisation that must justify itself", m: 2, ctx: "A government agency licenses taxi drivers. It must be able to tell every applicant why they were sent for extra checks.",
          q: "Explain one benefit to the agency of using a decision tree to choose who is sent for extra checks.",
          steps: [["A decision tree is easy to understand: each prediction is a route of tests that can be read.", "MP1", "The benefit. Accept 'it is a white box'."],
            ["So the agency can show an applicant exactly which answers led to the extra checks, and defend the decision.", "MP2", "Uses the agency's need to justify itself."]] },
        { v: "E", t: "One limitation", m: 2, ctx: "Bramble Toys retrains its decision tree every month to predict which customers will return an order. The tree looks completely different each time.",
          q: "Explain one limitation to Bramble Toys of using a decision tree for this.",
          steps: [["A decision tree is unstable: a small change in the training data can produce a very different tree.", "MP1", "The clue is that it changes every month."],
            ["So Bramble's managers cannot rely on one set of reasons for returns when they plan how to reduce them.", "MP2", "The effect on the retailer. Overfitting, leading to wrong predictions for new customers, also earns both marks."]] }
      ]
    }, {
      id: "it.random-forest", title: "Describe or judge a random forest",
      rules: ["Say MANY separate decision trees, each trained on a random sample of the records and features.",
        "Say how they are combined: a majority vote for a category, the average for a number.",
        "Benefits: more accurate than one tree, resists overfitting, copes with noisy data, ranks the features.",
        "Limitations: hard to explain, needs more computing power, and still learns any bias in the data."],
      traps: [{ text: "A random forest is not one big decision tree. It is many separate trees whose answers are combined." },
        { text: "The random forest does not remove bias. Every tree learns from the same biased records." }],
      variations: [
        { v: "A", t: "How it reaches a category", m: 3, ctx: "Ferris & Cole Insurance uses a random forest to label each new claim 'genuine' or 'suspicious'.",
          q: "Describe how the random forest decides the label for a new claim.",
          steps: [["Many decision trees have been built, each from a different random sample of past claims.", "MP1", "Many trees, and how they differ. Random features are also accepted."],
            ["Each tree makes its own prediction for the new claim.", "MP2", "One answer from each tree."],
            ["The label with the most votes is the forest's answer.", "MP3", "Majority vote."]] },
        { v: "B", t: "Combining the trees' answers", m: 2, ctx: "Two small random forests, each with five trees, make a prediction for a parcel company.\n\n| Prediction | Tree 1 | Tree 2 | Tree 3 | Tree 4 | Tree 5 |\n|---|---|---|---|---|---|\n| Will the parcel arrive late? | Yes | No | Yes | Yes | No |\n| Minutes to deliver it | 42 | 38 | 45 | 40 | 35 |",
          q: "State the final prediction of each forest.",
          steps: [["Late: Yes.", "MP1", "Three trees of the five say Yes: the majority vote."],
            ["Time: 40 minutes.", "MP2", "The average: 200 ÷ 5. A number is averaged, never voted on."]] },
        { v: "C", t: "A benefit beyond accuracy", m: 2, ctx: "Orwin Castings measures 60 things about every casting, from metal temperature to air humidity. It uses a random forest to predict which castings will crack.",
          q: "Explain one benefit to Orwin, other than accuracy, of using a random forest.",
          steps: [["A random forest can rank the features, showing which measurements mattered most to its predictions.", "MP1", "Also accept: it copes well with many features or noisy sensor data."],
            ["So Orwin can control the few conditions most linked to cracks instead of all 60, and waste less metal.", "MP2", "The effect on the manufacturer."]],
          trap: "The question rules out accuracy, so 'it makes better predictions' scores 0 here." },
        { v: "D", t: "One benefit and one limitation", m: 4, ctx: "Larkfield Hospitals wants to estimate each patient's risk of a heart attack from hundreds of measurements. Doctors will explain the result to the patient.",
          q: "Explain one benefit and one limitation to Larkfield of using a random forest to do this.",
          steps: [["Benefit: it is more accurate than a single tree, because the different trees' errors are outvoted…", "MP1", "The benefit."],
            ["…so more patients at real risk are found and treated early.", "MP2", "Applied to the hospital's patients."],
            ["Limitation: it is a black box, so there is no single route that shows how it reached one result…", "MP3", "The limitation. The computing power needed is also accepted."],
            ["…so a doctor cannot easily tell a patient why they were given a high risk, and the patient may not trust it.", "MP4", "Applied: these results have to be explained."]] }
      ]
    }, {
      id: "it.k-means-clusters", title: "Describe or judge K-Means clustering",
      rules: ["Say it is unsupervised: it finds groups in unlabelled data.",
        "k is the number of clusters, chosen by a person BEFORE it runs. A centroid is the centre of a cluster.",
        "The cycle: assign each record to its nearest centroid, move each centroid to the mean of its records, repeat until nothing changes cluster.",
        "The clusters mean nothing until an analyst looks at what their members have in common."],
      traps: [{ text: "K-Means does not predict a known category. It discovers groups that nobody has defined." },
        { text: "The algorithm does not find the best number of clusters for you. Choosing k is the analyst's job, and a poor choice gives meaningless groups." }],
      variations: [
        { v: "A", t: "k and centroid", m: 2, ctx: "Kestrel Broadcasting uses K-Means to group its viewers by the hours they watch and the number of channels they use.",
          q: "State what is meant by (a) k, (b) a centroid.",
          steps: [["(a) The number of clusters the viewers will be divided into, chosen before the algorithm runs.", "MP1", "'The number of clusters' is enough."],
            ["(b) The centre of a cluster: the mean of the viewers in it.", "MP2", "'The middle of a group' is accepted; 'a viewer' is not."]] },
        { v: "B", t: "One round of the algorithm", m: 3, ctx: "K-Means is part-way through grouping a bank's customers. This table shows how far one customer is from each centroid.\n\n| Centroid | Distance from the customer |\n|---|---|\n| 1 | 7.2 |\n| 2 | 3.1 |\n| 3 | 5.8 |",
          q: "State which cluster the customer joins, and describe what the algorithm does once every customer has been assigned.",
          steps: [["The customer joins cluster 2.", "MP1", "It is the nearest centroid: 3.1 is the smallest distance."],
            ["Each centroid moves to the mean of the customers now in its cluster.", "MP2", "The update step."],
            ["The customers are assigned again, and this repeats until none of them changes cluster.", "MP3", "The stopping point is needed."]] },
        { v: "C", t: "Finding the odd one out", m: 2, ctx: "Tidewell Water groups its business customers by how much water they use at different times of day.",
          q: "Explain how K-Means could help Tidewell to find customers whose meters may be faulty.",
          steps: [["A customer whose readings are far from every centroid does not fit any group, so it stands out as an anomaly.", "MP1", "How the algorithm shows it."],
            ["So Tidewell can send an engineer to check that meter instead of visiting every business.", "MP2", "How Tidewell uses it."]] },
        { v: "D", t: "One benefit and one limitation", m: 4, ctx: "Northgate College wants to group its 12,000 students by how they use its online learning site. It has never put students into groups like this before.",
          q: "Explain one benefit and one limitation to Northgate of using K-Means to do this.",
          steps: [["Benefit: it needs no labelled data, so it can find groups nobody has defined…", "MP1", "The benefit. Fast on large data is also accepted."],
            ["…so Northgate can discover, for example, students who only log on the night before a deadline, and offer them help.", "MP2", "Applied to the college."],
            ["Limitation: the number of clusters must be chosen in advance…", "MP3", "The limitation. Starting centroids and outliers are also accepted."],
            ["…so if Northgate picks the wrong k, very different students share a group and the support does not suit them.", "MP4", "Applied to the college."]] },
        { v: "E", t: "What happens after the clusters are found", m: 2, ctx: "Bramble Toys has run K-Means on its online shoppers and been given clusters numbered 1 to 4.",
          q: "Explain why Bramble cannot use the clusters for marketing until an analyst has studied them.",
          steps: [["K-Means only groups similar records; it does not say what the groups mean.", "MP1", "The characteristic."],
            ["An analyst must find what the shoppers in each cluster have in common, e.g. buying only in sales, before Bramble can choose an offer for it.", "MP2", "The consequence for the retailer."]] }
      ]
    }, {
      id: "it.choose-ml-algorithm", title: "Choose between the three algorithms, or compare them",
      rules: ["Ask first: is there a known answer for each past record? If not, it is K-Means.",
        "If there is, ask what matters most: explaining each decision (decision tree) or accuracy (random forest).",
        "A justification quotes the scenario: 'no categories yet', 'must give a reason', 'as accurately as possible'.",
        "A comparison names both sides of the same feature in one sentence."],
      traps: [{ text: "'It is the best algorithm' is not a justification. Say which need in the scenario it meets." },
        { text: "Decision trees and random forests are both supervised, so 'supervised' cannot be the difference between them." }],
      variations: [
        { v: "A", t: "Match the task to the algorithm", m: 3, ctx: "Three organisations describe a task.\n- **Insurer:** predict the cost of each claim as accurately as possible from 80 features.\n- **Housing charity:** predict who needs urgent help, and tell each person the reason.\n- **Museum:** find types of visitor from ticket and café data, with no types defined.",
          q: "Identify the most suitable machine learning algorithm for each task: decision tree, random forest or K-Means.",
          steps: [["Insurer: random forest.", "MP1", "Accuracy first, with many features."],
            ["Housing charity: decision tree.", "MP2", "Each person must be given a reason, so the route has to be readable."],
            ["Museum: K-Means.", "MP3", "There are no labels: the groups have to be discovered."]] },
        { v: "B", t: "Choose and justify", m: 3, ctx: "Penhallow Bank must decide which credit-card payments to stop. It has two million past payments marked 'fraud' or 'genuine'. A missed fraud costs the bank an average of £900.",
          q: "Identify the most suitable of the three machine learning algorithms for Penhallow, and explain your choice.",
          steps: [["Random forest.", "MP1", "The payments are labelled and accuracy matters most."],
            ["It combines many trees, so its predictions are more accurate than one decision tree's.", "MP2", "A reason that belongs to this algorithm."],
            ["So Penhallow misses fewer frauds, each of which costs it about £900.", "MP3", "The reason tied to the bank."]],
          trap: "A decision tree could do this job, but the scenario stresses the cost of being wrong, not the need to explain." },
        { v: "C", t: "Two differences", m: 4, ctx: "Kestrel Broadcasting is choosing between one decision tree and a random forest to predict which adverts viewers will skip.",
          q: "Explain two differences between a decision tree and a random forest that Kestrel should consider.",
          steps: [["A decision tree's prediction can be read as one route, but a random forest's comes from the votes of many trees.", "MP1", "Both sides of the first difference."],
            ["So only the tree lets Kestrel show an advertiser why its advert is likely to be skipped.", "MP2", "What the difference means for Kestrel."],
            ["A random forest needs far more computing power than a single tree.", "MP3", "Both sides of the second difference. Accuracy or overfitting are also accepted."],
            ["So Kestrel would pay more to run it on millions of viewers.", "MP4", "What the difference means for Kestrel."]] },
        { v: "D", t: "Why an algorithm does not fit", m: 2, ctx: "Larkfield Hospitals has 50,000 past patient records, each labelled 'readmitted' or 'not readmitted'. A manager suggests using K-Means to predict which patients will be readmitted.",
          q: "Explain why K-Means is not suitable for this task.",
          steps: [["K-Means is unsupervised: it finds groups in unlabelled data and does not learn from a known answer.", "MP1", "The mismatch."],
            ["So it would ignore Larkfield's 'readmitted' labels and could not say whether a patient will come back; a supervised algorithm is needed.", "MP2", "Applied to the hospital's records."]] }
      ]
    }, {
      id: "it.big-data-ml-ai-loop", title: "Explain how big data, machine learning and AI interact",
      rules: ["Say all three links: big data trains the machine learning model, the model powers the AI, and using the AI creates new data.",
        "Name the actual data in the scenario that goes in, and the actual new data that comes out.",
        "Finish the loop: the new data retrains the model, so it improves, or gets worse if the data is poor.",
        "'Interact' means both directions. One direction is half an answer."],
      traps: [{ text: "'AI uses big data' is only half of the interaction. The other half is that using AI creates more data." },
        { text: "AI and machine learning are not the same thing. Machine learning is one way of achieving AI." }],
      variations: [
        { v: "A", t: "From big data to machine learning", m: 2, ctx: "A new language-learning app wants machine learning to spot the mistakes each learner is about to make. It has data from only 60 learners.",
          q: "Explain why the app needs big data for its machine learning to work well.",
          steps: [["Machine learning needs a large and varied set of examples to learn patterns that hold for new cases.", "MP1", "What big data gives the model."],
            ["With only 60 learners the model could not generalise, so it would guess wrongly for learners with other first languages or ages.", "MP2", "Applied to the app."]] },
        { v: "B", t: "From AI back to big data", m: 2, ctx: "A smart heating company's AI sets the temperature in 300,000 homes. People can turn the setting up or down.",
          q: "Explain how using the AI adds to the company's big data.",
          steps: [["Each time the AI sets a temperature, the home's response is recorded, including whether someone changed it.", "MP1", "The new data the AI's use creates."],
            ["That new data is used to retrain the model, so later settings suit each home better.", "MP2", "Closes the loop. 'More volume and velocity' is also accepted."]] },
        { v: "C", t: "The whole loop", m: 4, ctx: "Swiftlink Mobile uses AI to predict which phone masts will be overloaded and to move traffic to others.",
          q: "Explain how big data, machine learning and AI interact in Swiftlink's system.",
          steps: [["Big data from the masts, such as the number of calls each minute, is used to train a machine learning model…", "MP1", "Big data to machine learning."],
            ["…so the model learns the patterns that come before an overload.", "MP2", "What the learning produces."],
            ["The trained model is the intelligence in the AI, which predicts an overload and moves traffic…", "MP3", "Machine learning to AI."],
            ["…and what happens next is recorded as new data that retrains the model, so its predictions improve.", "MP4", "AI back to big data."]] },
        { v: "D", t: "When the loop makes things worse", m: 2, ctx: "A faulty update has made one in five of a delivery company's vans report the wrong location. The location data is used to retrain its route-planning AI every night.",
          q: "Explain the effect this could have on the company's AI.",
          steps: [["The model is retrained on inaccurate data, so it learns wrong patterns.", "MP1", "Poor veracity passes into the model."],
            ["So the AI plans poor routes and deliveries arrive late, and it gets worse each night until the data is corrected.", "MP2", "The consequence for the company."]] }
      ]
    }],
    practice: [
      [1, 1, "State what a machine learning algorithm learns from.", ["Data / past examples (1)", "Accept 'training data'. Do not accept 'a programmer' or 'rules'."], { arch: "it.machine-learning-basics" }],
      [1, 2, "Identify two tasks, other than reading scans, that AI could carry out for a hospital.", ["Any one task that uses data, e.g. forecasting how many patients will arrive (1)", "A second, different task, e.g. flagging patients at high risk / answering patients' questions through a chatbot (1)", "Do not accept 'storing records' or 'making things faster': neither needs intelligence."], { arch: "it.ai-in-data-science", ctx: "St Bride's Hospital already uses AI to read X-rays." }],
      [1, 2, "State which prediction the decision tree gives for (a) order 1 and (b) order 2.", ["(a) likely to be late (1)", "(b) likely to be on time (1)", "The route is not needed for State. A route with no prediction does not score."],
        { arch: "it.decision-tree", fig: tree("Going overseas?", "Sent by air?", "Ordered after 3 pm?", ["on time", "late", "late", "on time"], "The furniture maker's decision tree. The leaves say whether an order is likely to be on time or late."), ctx: "A furniture maker predicts late orders with this decision tree. Order 1 is going overseas by sea. Order 2 is going to Leeds and was placed at 10 am." }],
      [2, 2, "Explain why the bank should test its model on data that was not used to train it.", ["It shows how accurate the model is on cases it has never seen / it reveals overfitting (1)", "So the bank does not start using a model that looks accurate but wrongly refuses new customers (1)", "Do not accept 'to check that it works' alone."], { arch: "it.machine-learning-basics", ctx: "Marlow Savings Bank has trained a model to predict which customers will repay a loan." }],
      [2, 2, "Explain one limitation to the energy company of using a random forest for this.", ["It is hard to explain one prediction / it is a black box, with no single route to read (1)", "So the company cannot tell a customer why they were chosen for an inspection, which may lead to complaints (1)", "Accept: it needs more computing power (first mark), so it costs the company more to score every home (second mark)."], { arch: "it.random-forest", ctx: "An energy company uses a random forest to choose which homes to inspect for unsafe meters." }],
      [2, 3, "Describe how K-Means would sort the magazine's readers into four groups.", ["k is set to 4 and four centroids are placed (1)", "Each reader is put in the cluster whose centroid is nearest (1)", "The centroids move to the mean of their readers and this repeats until no reader changes group (1)", "Accept named features, such as articles read a week, as part of the second point. Do not accept 'it sorts them by age': no category is given to it."], { arch: "it.k-means-clusters", ctx: "An online magazine has reading data for 700,000 readers." }],
      [2, 4, "Explain one benefit and one limitation to the exam centre of using AI to do this.", ["Benefit: AI can watch every camera at once without getting tired (1)", "So the centre can run more exams without paying for more invigilators (1)", "Limitation: AI only finds unusual patterns, which are not proof of cheating (1)", "So an honest candidate who moves a lot could be accused, and the centre must have staff check each alert (1)", "Accept other benefits and limitations applied to the centre. Do not accept a benefit given as a limitation."], { arch: "it.ai-in-data-science", ctx: "An exam centre wants AI to watch its cameras and flag behaviour that could be cheating." }],
      [3, 3, "Identify the most suitable of the three machine learning algorithms for the fire service, and explain your choice.", ["Decision tree (1)", "Each prediction is a route of tests that people can read (1)", "So the fire service can tell an owner exactly why their building was put first (1)", "Accept random forest only if the answer explains how the owners would still be given a reason. K-Means scores 0: past inspections are labelled."], { arch: "it.choose-ml-algorithm", ctx: "A fire service has 30,000 past inspections, each marked 'safe' or 'unsafe'. It wants to choose which buildings to inspect first, and by law it must give each owner the reason." }],
      [3, 4, "Explain how big data, machine learning and AI interact in the game.", ["Big data from millions of matches trains a machine learning model (1)", "So the model learns which players are evenly matched (1)", "The AI uses the model to put players into matches (1)", "Each result is new data that retrains the model, so later matches are fairer (1)", "Do not accept 'AI uses the data' alone for the first two marks. The answer must name data from the game."], { arch: "it.big-data-ml-ai-loop", ctx: "An online game uses AI to match players of similar skill." }],
      [3, 4, "Explain two reasons why the insurer should not replace its decision tree with a random forest.", ["A random forest is hard to explain, while a decision tree shows the route to each price (1)", "So staff could no longer tell a driver what raised their price (1)", "A random forest builds hundreds of trees, so it needs more computing power (1)", "So quotes would cost more to produce and could take longer to appear on the website (1)", "Do not accept 'it is less accurate': a random forest is usually more accurate. Bias is not a reason either, since both learn it."], { arch: "it.choose-ml-algorithm", ctx: "A car insurer prices policies with a decision tree. Staff read the tree to explain prices to drivers who phone." }]
    ]
  };
})();

/* Kurenai OS — js/data/exams/edexcel-9ma0-s.js
   Edexcel A-level Mathematics (9MA0) Paper 3, the full Companion (roadmap
   5.8; invariant 130): Statistics (Paper 3, Section A) (S1.1–S5.3).
   AUTHORED, original (see aqa-7517-2-45.js for the shape and the rules):
   every question and worked answer is written by KurenaiOS in the board's
   style; real questions are referenced by series and number only (from the
   index). Marks are Edexcel's: M method, A accuracy (needs its M), B
   independent, dM a method that needs the one before. A practice question in
   parts is [difficulty, marks, stem, [], { parts: [[marks, question, [scheme],
   { msFig? }], …], arch }]. Every number, root, derivative, integral and
   probability was checked by program (sympy, scipy) before it was written. */
(function () {
  var X = window.KOS_EXAMS = window.KOS_EXAMS || {};
  var D = X.deep = X.deep || {};
  var P = D["edexcel-9ma0-3"] = D["edexcel-9ma0-3"] || { leaves: {} };
  P.partial = true;
  var L = P.leaves;

  /* ---- figure helpers (the notes' own figure types) ---- */
  /* a histogram: bars [[from, to, height]…]; hl = indexes to pick out */
  function hist(bars, o) {
    return { x: o.x, y: o.y, w: o.w || 480, h: o.h || 260, axes: { x: o.xl || "x", y: o.yl == null ? "frequency density" : o.yl, xt: o.xt, yt: o.yt || [] },
      items: bars.map(function (b, i) { var on = o.hl && o.hl.indexOf(i) >= 0; return { poly: [[b[0], 0], [b[1], 0], [b[1], b[2]], [b[0], b[2]]], fill: on ? "accent2" : "accent", alpha: on ? 0.42 : 0.22, c: on ? "accent2" : "accent", w: 1.4 }; }).concat(o.extra || []), cap: o.cap };
  }
  /* box plots on one scale: rows [{min, q1, med, q3, max, out, lab}] */
  function boxes(rows, o) {
    var n = rows.length, it = [];
    rows.forEach(function (r, i) {
      var y = (n - i) * 2 - 1.2;
      it.push({ boxplot: { min: r.min, q1: r.q1, med: r.med, q3: r.q3, max: r.max, out: r.out || [] }, y: y, h: 0.5, c: i ? "accent2" : "accent" });
      if (r.lab) it.push({ text: [o.x[0], y + 0.95], t: r.lab, pos: "e", size: 12, c: "text2", off: 2 });
    });
    return { x: o.x, y: [0, n * 2 + 0.2], w: o.w || 480, h: o.h || 60 + n * 60, axes: { x: o.xl, y: "", xt: o.xt, yt: [] }, items: it, cap: o.cap };
  }
  /* points joined by straight lines: a cumulative frequency graph or a polygon */
  function joined(sets, o) {
    var it = [];
    sets.forEach(function (s, i) {
      var c = i ? "accent2" : "accent";
      it.push({ poly: s.pts, close: false, c: c, w: 2, dash: !!i });
      s.pts.forEach(function (p) { it.push({ pt: p, r: 3, c: c }); });
      if (s.lab) it.push({ text: s.lab, t: s.name, size: 12, c: c, b: true });
    });
    return { x: o.x, y: o.y, w: o.w || 480, h: o.h || 260, axes: { x: o.xl, y: o.yl, xt: o.xt, yt: o.yt }, items: it.concat(o.extra || []), cap: o.cap };
  }
  function scatter(pts, o) {
    return { x: o.x, y: o.y, w: o.w || 440, h: o.h || 240, axes: { x: o.xl, y: o.yl, xt: o.xt, yt: o.yt },
      items: pts.map(function (p) { return { pt: p, r: 3.4, c: "accent" }; }).concat(o.extra || []), cap: o.cap };
  }
  /* a Venn diagram in pixels: circles [[cx, cy, r, name, dx, dy]], labels [[x, y, text]] */
  function venn(circles, labels, o) {
    o = o || {};
    var w = o.w || 380, h = o.h || 210, cols = ["accent", "accent2", "accent3", "text2"];
    var it = [{ poly: [[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], c: "muted", w: 1.4 }];
    circles.forEach(function (c, i) {
      it.push({ circle: [c[0], c[1], c[2]], fill: cols[i % 4], alpha: 0.09, c: cols[i % 4], w: 1.8 });
      it.push({ text: [c[0] + c[4], c[1] + c[5]], t: c[3], size: 14, c: cols[i % 4], b: true, i: true });
    });
    labels.forEach(function (l) { it.push({ text: [l[0], l[1]], t: l[2], size: 12.5, c: "text" }); });
    return { w: w, h: h, items: it, cap: o.cap };
  }
  /* a two-stage tree: first [[label, prob]], second[i] = [[label, prob, result?]] */
  function tree(first, second, o) {
    o = o || {};
    var rows = 0, k = 0, it = [], y0 = 10;
    second.forEach(function (s) { rows += s.length; });
    var W = o.w || 520, H = o.h || Math.max(150, rows * 36 + 20), lh = (H - 2 * y0) / rows, ry = H / 2;
    first.forEach(function (f, i) {
      var ys = second[i].map(function () { return y0 + lh * (k++ + 0.5); }), my = (ys[0] + ys[ys.length - 1]) / 2;
      it.push({ line: [[24, ry], [175, my]], c: "text2", w: 1.5 }, { text: [99.5, (ry + my) / 2 - 9], t: f[1], size: 11.5, c: "accent2" }, { text: [181, my], t: f[0], pos: "e", size: 12.5, c: "text", b: true, off: 0 });
      second[i].forEach(function (s, j) {
        it.push({ line: [[218, my], [345, ys[j]]], c: "text2", w: 1.5 }, { text: [281, (my + ys[j]) / 2 - 8], t: s[1], size: 11.5, c: "accent2" }, { text: [351, ys[j]], t: s[0], pos: "e", size: 12.5, c: "text", b: true, off: 0 });
        if (s[2]) it.push({ text: [405, ys[j]], t: s[2], pos: "e", size: 11.5, c: "accent", off: 0 });
      });
    });
    return { w: W, h: H, items: it, cap: o.cap };
  }
  /* a Normal curve with shaded intervals sh [[from, to]] and marks vl [[x, label]] */
  function normal(mu, sd, sh, vl, o) {
    o = o || {};
    var f = "exp(-((x-(" + mu + "))^2)/(2*" + sd + "^2))", lo = mu - 3.6 * sd, hi = mu + 3.6 * sd;
    return { x: [lo, hi], y: [0, 1.15], w: o.w || 460, h: o.h || 190, axes: { x: o.xl || "x", y: "", xt: o.xt || [mu - 2 * sd, mu - sd, mu, mu + sd, mu + 2 * sd], yt: [] },
      items: (sh || []).map(function (s) { return { shade: { fn: f, from: Math.max(lo, s[0]), to: Math.min(hi, s[1]) }, c: "accent2", alpha: 0.4 }; })
        .concat([{ fn: f, from: lo, to: hi, c: "accent", w: 2.2 }], (vl || []).map(function (v) { return { vline: v[0], label: v[1], c: "text2" }; })), cap: o.cap };
  }

  /* ================= S1.1 Populations, samples and sampling ================= */
  L["S1.1"] = {
    archetypes: [{
      id: "m.sampling",
      rules: ["\"Describe how\" is marked on ingredients: a numbered list (sampling frame), random numbers, the number from each group. Write each one as its own sentence.",
        "Stratified and quota samples both use proportional numbers. Stratified picks at random from a list; quota takes whoever is available until each group is full.",
        "Systematic: work out $k = \\frac{\\text{population}}{\\text{sample}}$, start at a RANDOM place from 1 to $k$, then take every $k$th.",
        "A reason must belong to this situation: say who would be missed, or why no list exists. \"It is biased\" on its own earns nothing.",
        "No sampling frame means no random sample of any kind, so the answer is quota or opportunity."],
      traps: [{ text: "Leaving out the word \"random\". \"Take 18 from the under-16s\" could be a quota sample, so the mark for random selection is lost." },
        { text: "Starting a systematic sample at item 1. Without a random start, most items can never be chosen." },
        { text: "Writing \"randomly choose\" in a description of quota sampling. That contradicts the method and loses the mark." }],
      variations: [
        { v: "A", t: "Describe a stratified sample", m: 3,
          q: "A swimming club has 126 members aged under 16, 84 aged 16 to 25 and 210 aged over 25. The secretary has a list of all the members. Describe how she could take a stratified sample of 60 members, stratified by age group.",
          steps: [["Sizes: the club has $126 + 84 + 210 = 420$ members, so take $\\frac{126}{420} \\times 60 = 18$ under 16, $\\frac{84}{420} \\times 60 = 12$ aged 16 to 25 and $\\frac{210}{420} \\times 60 = 30$ over 25.", "B1", "All three numbers, in proportion to the strata"],
            ["Make a separate numbered list for each age group: 1 to 126, 1 to 84 and 1 to 210.", "B1", "A sampling frame for EACH stratum"],
            ["Use a random number generator to choose 18, 12 and 30 different numbers from the three lists, ignoring repeats, and select the members with those numbers.", "B1", "Random selection within each stratum"]],
          trap: "One list of all 420 members with 60 random numbers is a simple random sample, not a stratified one." },
        { v: "B", t: "Describe a systematic sample, and when it goes wrong", m: 4,
          q: "A factory makes 1200 circuit boards in one shift. The boards come off the line in order and each is numbered. (a) Describe how a systematic sample of 48 boards could be taken. (3) (b) The line has 5 soldering heads, used in turn. Explain why the sample in (a) might not be representative. (1)",
          steps: [["(a) $\\frac{1200}{48} = 25$, so the interval is 25.", "B1", "Population divided by sample size"],
            ["Choose a random number from 1 to 25 for the first board.", "B1", "The random start"],
            ["Then take every 25th board after it, for example boards 9, 34, 59, … until 48 have been chosen.", "B1", "Every $k$th item"],
            ["(b) 25 is a multiple of 5, so every board chosen comes from the same soldering head. The faults of the other four heads would be missed.", "B1", "The pattern in the list matches the interval, said in context"]] },
        { v: "C", t: "No frame, so a quota sample", m: 4,
          q: "A researcher wants the views of passengers using a railway station one Saturday. He believes that 45% of the passengers are commuters, 35% are on leisure trips and 20% are on business. (a) Give a reason why he cannot take a stratified sample. (1) (b) Describe how he could take a quota sample of 40 passengers. (3)",
          steps: [["(a) There is no sampling frame: no list of everyone who will use the station that day exists.", "B1", "The missing ingredient, in context"],
            ["(b) Quotas: $0.45 \\times 40 = 18$ commuters, $0.35 \\times 40 = 14$ leisure and $0.2 \\times 40 = 8$ business passengers.", "B1", "Quotas in proportion"],
            ["Ask passengers as they pass, find which group each belongs to, and include them if that group's quota is not full.", "B1", "Non-random selection by the interviewer"],
            ["Ignore any further passengers of a group once its quota is full, and stop when all three are full.", "B1", "What happens when a quota is filled"]],
          trap: "Do not write \"randomly select passengers\". With no list there is no random selection." },
        { v: "D", t: "Name, criticise and improve", m: 4,
          q: "Ines wants to know how much time students at her college spend on homework. At 4.30 pm on Friday she asks the first 25 students she meets in the college library. (a) Name the sampling method Ines has used. (1) (b) Give a reason, in context, why her sample may not represent the college. (1) (c) The college has a register of its students, split into Year 12 and Year 13. Name a better method and give one reason for your choice. (2)",
          steps: [["(a) Opportunity (convenience) sampling.", "B1", "The name alone"],
            ["(b) Students in the library late on a Friday are likely to do more homework than most, so the sample would overestimate the time.", "B1", "Who is over-represented and what it does to the result"],
            ["(c) Stratified sampling by year group (or simple random sampling from the register).", "B1", "A named random method that the register makes possible"],
            ["The two year groups have different amounts of homework, and stratifying represents each in proportion to its size.", "B1", "A reason that fits the method named; for simple random: every student is equally likely to be chosen"]] }
      ]
    }, {
      id: "m.census-sample", title: "Population, census, sample, and what a sample can tell you", match: "census|population|sample size",
      rules: ["A population is the WHOLE set of interest; a census uses every member; a sample is a subset.",
        "A sampling unit is one member; a sampling frame is the list of all of them.",
        "Census: completely accurate, but slow and costly, and impossible if testing destroys the item.",
        "Different samples give different answers. That is natural variation, not a mistake.",
        "A larger sample is more reliable, but it does not remove bias."],
      traps: [{ text: "\"A census is more accurate\" is too weak. It is COMPLETELY accurate, because every member is used." },
        { text: "Saying a small random sample is biased. Small samples vary more; bias comes from the way members are chosen." }],
      variations: [
        { v: "A", t: "Census or sample?", m: 3,
          q: "A company makes climbing ropes. It wants to know the load at which its ropes break. (a) State what is meant by a census. (1) (b) Explain why the company should not use a census. (1) (c) Give one disadvantage of using a sample instead. (1)",
          steps: [["(a) A census collects data from every member of the population: here, every rope made.", "B1", "\"Every member\" is the mark"],
            ["(b) Testing a rope breaks it, so a census would leave no ropes to sell.", "B1", "Destruction, in context"],
            ["(c) The result is only an estimate: a different sample of ropes could give a different breaking load.", "B1", "Uncertainty or natural variation; \"it may not represent all the ropes\" also scores"]] },
        { v: "B", t: "Name the population, the frame and the unit", m: 3,
          q: "A vet's practice looks after 640 registered dogs. The vet wants to estimate the mean mass of these dogs from a random sample of 50. State (a) the population, (b) a suitable sampling frame, (c) the sampling units.",
          steps: [["(a) All 640 dogs registered with the practice.", "B1", "The whole set, not the 50 and not \"all dogs\""],
            ["(b) The practice's register (a numbered list) of the 640 dogs.", "B1", "A list you could number and pick from"],
            ["(c) The individual registered dogs.", "B1", "One member of the population"]] },
        { v: "C", t: "Two samples that disagree", m: 4,
          q: "Two students each estimate the mean number of minutes per day that pupils at their school spend walking. Arlo takes a simple random sample of 15 pupils and gets 34 minutes. Beth takes a simple random sample of 90 pupils and gets 27 minutes. (a) Explain why the two estimates are different even though both methods are correct. (1) (b) State, with a reason, whose estimate is more reliable. (2) (c) Cara asks 200 pupils who arrive on foot. Explain why her larger sample need not be better. (1)",
          steps: [["(a) The samples contain different pupils, so natural variation makes their means different.", "B1", "Different members, different statistics"],
            ["(b) Beth's.", "B1", "The choice"],
            ["Her sample is larger, and larger random samples vary less from one to another.", "B1", "The reason that goes with it"],
            ["(c) She asks only pupils who walk to school, so her sample is biased and will overestimate the mean. Its size does not remove the bias.", "B1", "Bias named, in context"]] }
      ]
    }, {
      id: "m.large-data-set", title: "Use what you know of the large data set", match: "large data set|cleaning|incorrect variable|rainfall data recording",
      rules: ["Learn the frame: 8 stations, 1 May to 31 October, 1987 and 2015, 184 days a station a year.",
        "Know each variable with its unit: °C, mm, hPa, knots, hours, %, oktas (whole numbers 0 to 8), decametres.",
        "tr is a trace, less than 0.05 mm: replace it by a number such as 0 or 0.025. n/a is missing: leave it out and reduce $n$.",
        "Perth is in the southern hemisphere, so June to August is its winter.",
        "The overseas stations hold fewer variables: no sunshine, humidity, cloud, visibility, wind direction or gust."],
      traps: [{ text: "Treating n/a as zero. It adds a false value to the sum and makes $n$ too large." },
        { text: "Using the data to say something about a whole year, or about a trend: it covers May to October in two years only." }],
      variations: [
        { v: "A", t: "Which variable is this?", m: 3,
          q: "Four columns copied from the large data set for Heathrow, July 2015, have lost their headings. Three of the columns begin as follows.\n\n| Column | Day 1 | Day 2 | Day 3 | Day 4 |\n|---|---|---|---|---|\n| P | 7 | 3 | 8 | 5 |\n| Q | 1013 | 1016 | 1009 | 1011 |\n| R | 2700 | 1900 | 3100 | 2400 |\n\nUsing your knowledge of the large data set, name the variable in each column and state its units.",
          steps: [["P: Daily Mean Total Cloud Cover, in oktas. Whole numbers from 0 to 8.", "B1", "Name and unit"],
            ["Q: Daily Mean Pressure, in hPa. Values near 1000 to 1030.", "B1", "Name and unit"],
            ["R: Daily Mean Visibility, in decametres (Dm). 2700 Dm is 27 km.", "B1", "Name and unit; metres is wrong"]] },
        { v: "B", t: "Clean the rainfall, then use it", m: 4,
          q: "The Daily Total Rainfall, in mm, recorded at one UK station on 12 days is shown below.\n\ntr, 0, 2.6, n/a, tr, 0.4, 7.2, 0, n/a, 1.8, 3.0, 0\n\n(a) Explain how the data must be cleaned before a mean can be calculated. (2) (b) Calculate the mean daily rainfall for the cleaned data. (2)",
          steps: [["(a) tr means a trace, less than 0.05 mm. Replace each tr by a number, for example 0.", "B1", "Accept any value from 0 to 0.05, such as 0.025"],
            ["n/a means the reading is not available. Leave those two days out, so $n = 10$.", "B1", "Removed, not counted as 0"],
            ["(b) $\\sum r = 2.6 + 0.4 + 7.2 + 1.8 + 3.0 = 15.0$ and mean $= \\frac{15.0}{10}$", "M1", "Their total divided by 10"],
            ["$= 1.5$ mm", "A1", "With tr as 0.025: $15.05 \\div 10 = 1.505$ mm, also correct"]],
          trap: "Dividing by 12 counts the missing days as dry days." },
        { v: "C", t: "The southern hemisphere", m: 3,
          q: "Tariq groups the Daily Mean Temperature at Perth in 2015 by month. He says, \"The highest monthly mean should be in July, as it is at Heathrow.\" (a) Using your knowledge of the large data set, explain why Tariq is wrong. (2) (b) Suggest which month from the large data set has the highest mean temperature at Perth. (1)",
          steps: [["(a) Perth is in Australia, in the southern hemisphere,", "B1", "Where Perth is"],
            ["so its seasons are reversed: July is mid-winter there and has some of its lowest temperatures.", "B1", "What that does to July"],
            ["(b) October (or May), at one end of the May to October period.", "B1", "A month away from the winter"]] },
        { v: "D", t: "What the data cannot tell you", m: 3,
          q: "A student wants to use the large data set to investigate three claims: (i) the mean number of hours of sunshine a day in Beijing was greater than in Leeming in 2015, (ii) the total rainfall for the whole of 2015 was greater in Hurn than in Leuchars, (iii) summers at Camborne became steadily warmer from 1987 to 2015. For each claim, explain why the large data set cannot be used to decide it.",
          steps: [["(i) Daily Total Sunshine is recorded only for the UK stations, so there are no values for Beijing.", "B1", "A missing variable"],
            ["(ii) The data run only from May to October, so the rain that fell in the other six months is not included.", "B1", "A missing part of the year"],
            ["(iii) There are data for 1987 and 2015 only. Two years can show a difference but not a steady change in between.", "B1", "Missing years"]] }
      ]
    }],
    practice: [
      [1, 2, "A firm makes fireworks. It wants to know how long its fireworks burn. State one advantage of a census in general, and explain why the firm should take a sample.", ["B1: a census is completely accurate / every member of the population is included", "B1: testing a firework destroys it, so a census would leave none to sell"], { arch: "m.census-sample" }],
      [1, 3, "A raffle is drawn at a school fair.", [], { parts: [
        [1, "Tickets numbered 1 to 500 are put in a drum, mixed, and 20 are drawn without looking. Name this sampling method.", ["B1: simple random sampling"]],
        [2, "The 500 tickets are instead laid out in order, one of the first 25 is chosen at random, and every 25th ticket after it is taken. Name this method and give one advantage it has over the first.", ["B1: systematic sampling", "B1: quick to use / spreads the sample evenly through the list / no need to generate 20 random numbers"]]
      ], arch: "m.sampling" }],
      [2, 4, "A museum has 355 volunteers: 152 guides, 118 in the shop and 85 in the archive. A stratified sample of 50 is needed.", [], { parts: [
        [2, "Calculate the number to be sampled from each group.", ["M1: a correct expression for one group, e.g. $\\frac{152}{355} \\times 50 = 21.4\\ldots$", "A1: 21 guides, 17 in the shop and 12 in the archive (total 50)"]],
        [2, "Describe how the volunteers from the archive should be chosen.", ["B1: number the archive volunteers from 1 to 85", "B1: use random numbers to choose 12 different ones (ignoring repeats)"]]
      ], arch: "m.sampling" }],
      [2, 3, "A council wants to know what residents think of a new park. One officer plans to telephone every 30th name in the telephone directory, starting from a random name on the first page. Name the method, and give one advantage and one disadvantage of it in this context.", ["B1: systematic sampling", "B1: advantage, e.g. quick and simple for a long list / spread through the whole directory", "B1: disadvantage in context, e.g. residents who are not in the directory (many have only a mobile phone) can never be chosen"], { arch: "m.sampling" }],
      [2, 4, "Mina uses the large data set to study the Daily Maximum Gust at Hurn in 2015. She takes a sample of 23 days.", [], { parts: [
        [1, "State the units of Daily Maximum Gust.", ["B1: knots"]],
        [2, "Describe how Mina could take a simple random sample of 23 days.", ["B1: number the 184 days from 1 to 184", "B1: use a random number generator to choose 23 different numbers and take the days with those numbers"]],
        [1, "Two of the days chosen show n/a. State what Mina should do before calculating a mean.", ["B1: leave them out and divide by 21 (or choose two more days at random)"]]
      ], arch: "m.large-data-set" }],
      [2, 3, "A student uses the large data set to compare the Daily Mean Temperature at Leuchars and Camborne. She uses all of the May to October data for both places in 2015 and finds that the mean for Leuchars is lower.", [], { parts: [
        [1, "State, with a reason, whether you would expect this result.", ["B1: yes, because Leuchars is further north (Scotland) and Camborne is in the south-west of England"]],
        [2, "She concludes that Leuchars is always colder than Camborne. Give two reasons why her data do not justify this.", ["B1: the data cover only May to October (not a whole year) / only one year", "B1: a lower mean does not make every day colder: some days at Leuchars could be warmer"]]
      ], arch: "m.large-data-set" }],
      [3, 6, "A cinema chain wants to estimate the mean amount that customers spend on snacks. On a Tuesday afternoon the manager of one cinema asks the first 80 customers who leave. The next week she takes a second sample of 80 in the same way at 10 pm on Saturday. The means are £2.15 and £6.40.", [], { parts: [
        [1, "Name the sampling method used.", ["B1: opportunity (convenience) sampling"]],
        [2, "Give two reasons, other than chance, why the two means could be so different.", ["B1: a reason about who comes, e.g. afternoon customers may be mostly retired people or parents, evening ones groups of young adults", "B1: a second reason about the occasion, e.g. a longer or more popular film, prices or offers on a Tuesday, people out for the evening"]],
        [2, "The manager says that a single sample of 160 on Tuesday afternoon would have been more reliable than two samples of 80. Comment on this.", ["B1: a larger sample does reduce the effect of chance", "B1: but it would still be biased, as it contains only Tuesday afternoon customers"]],
        [1, "Suggest how a more representative sample of the customers could be taken without a sampling frame.", ["B1: quota sampling, with a quota for each day or time of day (or age group) in proportion to the number of customers"]]
      ], arch: "m.sampling" }],
      [3, 7, "Owen treats the Daily Total Rainfall for Leuchars, for the 31 days of August 1987 in the large data set, as a population. For his copy of the data, 26 of the days have numerical values, 3 are recorded as tr and 2 as n/a. The sum of the 26 numerical values is 63.8 mm.", [], { parts: [
        [1, "State the name given to using every member of a population.", ["B1: census"]],
        [2, "Owen replaces each tr by 0.025 and ignores each n/a. Find the mean he obtains.", ["M1: $\\frac{63.8 + 3 \\times 0.025}{29}$", "A1: 2.20 mm (awrt 2.20)"]],
        [2, "His friend counts both tr and n/a as 0 and uses all 31 days. Find her mean, and explain which of the two is the better value.", ["B1: $\\frac{63.8}{31} = 2.06$ mm", "B1: Owen's: n/a means that no reading is available, not that no rain fell, so those days should not be counted"]],
        [2, "Owen takes the 1st, 8th, 15th, 22nd and 29th of August as a sample to estimate the mean. Give two criticisms of this sample.", ["B1: 5 days is a very small sample, so the estimate could be far from the true mean", "B1: the start was not chosen at random, so it is not a random sample (or all five days fall on the same day of the week)"]]
      ], arch: "m.large-data-set" }]
    ]
  };

  /* ================= S2.1 Single-variable data and histograms ================= */
  L["S2.1"] = {
    archetypes: [{
      id: "m.histograms",
      rules: ["Area represents frequency, never height. Frequency density $= \\frac{\\text{frequency}}{\\text{class width}}$.",
        "With no scale, or a scale in centimetres, use one bar whose frequency you know: find the frequency for one unit of area, then use it for every other bar.",
        "For part of a bar take the same fraction of its frequency. This assumes the values are evenly spread through the class.",
        "A curve fitted to frequency densities has total area equal to the total frequency, so integrate and set the answer equal to $n$.",
        "Show the area or the fraction you use: that line is the method mark."],
      traps: [{ text: "Comparing or adding heights when the classes have different widths." },
        { text: "Reading the width of a bar as its upper boundary. A bar from 30 to 45 has width 15." },
        { text: "Dividing by the wrong total when a probability is asked for: add up every bar's frequency first." }],
      variations: [
        { v: "A", t: "Width and height of a bar in centimetres", m: 3,
          q: "The times, $t$ minutes, taken by 120 people to finish a fun run are summarised below.\n\n| Time | $20 \\le t < 25$ | $25 \\le t < 28$ | $28 \\le t < 30$ | $30 \\le t < 35$ | $35 \\le t < 45$ |\n|---|---|---|---|---|---|\n| Frequency | 18 | 24 | 30 | 36 | 12 |\n\nA histogram is drawn. The bar for $25 \\le t < 28$ is 1.5 cm wide and 6 cm high. Find the width and the height of the bar for $30 \\le t < 35$.",
          steps: [["3 minutes is 1.5 cm, so 5 minutes is $5 \\times 0.5 = 2.5$ cm wide.", "B1", "The horizontal scale: 0.5 cm a minute"],
            ["Known bar: area $1.5 \\times 6 = 9$ cm² for 24 people, so one person is $\\frac{9}{24} = 0.375$ cm². The new bar has area $36 \\times 0.375 = 13.5$ cm².", "M1", "Area in proportion to frequency"],
            ["Height $= \\frac{13.5}{2.5} = 5.4$ cm", "A1", "Area divided by THEIR width"]],
          methods: [{ name: "Area per person", rec: true, when: "Always works, and it is the clearest to mark.", lines: [["$24$ people $\\to 9$ cm², so $36 \\to 13.5$ cm²", "M1"], ["$13.5 \\div 2.5 = 5.4$ cm", "A1"]] },
            { name: "Frequency densities", when: "Quick when the densities are easy numbers.", lines: [["Densities $\\frac{24}{3} = 8$ and $\\frac{36}{5} = 7.2$; heights are in the same ratio, $\\frac{7.2}{8} \\times 6$", "M1"], ["$= 5.4$ cm", "A1"]], slip: "Using the ratio of the frequencies, $\\frac{36}{24}$, instead of the densities." }] },
        { v: "B", t: "A histogram with no vertical scale", m: 4,
          q: "The histogram shows the distances, $d$ metres, thrown by a group of students. The vertical scale is missing. Given that 28 students threw more than 30 m, (a) show that there are 68 students in the group, (2) (b) estimate the number of students who threw between 22 m and 32 m. (2)",
          fig: hist([[10, 20, 2], [20, 25, 7], [25, 30, 9], [30, 40, 5], [40, 60, 1]], { x: [5, 64], y: [0, 10], xl: "distance d (m)", yl: "", xt: [10, 20, 25, 30, 40, 60], yt: [1, 2, 3, 4, 5, 6, 7, 8, 9], cap: "The vertical axis is marked in grid squares only: the frequency density scale is not given." }),
          steps: [["(a) In grid units, the area over 30 m is $10 \\times 5 + 20 \\times 1 = 70$, so one student is $\\frac{70}{28} = 2.5$ units.", "M1", "Known frequency matched to its area"],
            ["Total area $= 20 + 35 + 45 + 50 + 20 = 170$ and $\\frac{170}{2.5} = 68$ students.", "A1*", "All five areas shown, given answer reached"],
            ["(b) Area from 22 to 32 $= 3 \\times 7 + 5 \\times 9 + 2 \\times 5 = 76$", "M1", "Part bars at both ends, the whole bar between"],
            ["$\\frac{76}{2.5} = 30.4$, so about 30 students.", "A1", "Accept 30 or 30.4"]] },
        { v: "C", t: "A probability, then a comment on a Normal model", m: 4,
          q: "The waiting times, $T$ minutes, of 100 customers at a garage are shown on a histogram with these frequency densities.\n\n| Time (min) | 0–5 | 5–10 | 10–20 | 20–30 | 30–60 |\n|---|---|---|---|---|---|\n| Frequency density | 1.6 | 4.2 | 3.8 | 2.4 | 0.3 |\n\n(a) Use the histogram to estimate $P(8 < T < 25)$. (2) (b) The manager suggests that $T$ is Normally distributed. Comment on this suggestion. (2)",
          steps: [["(a) Frequency $= 2 \\times 4.2 + 10 \\times 3.8 + 5 \\times 2.4 = 8.4 + 38 + 12 = 58.4$", "M1", "Width used $\\times$ density for each part"],
            ["$P(8 < T < 25) \\approx \\frac{58.4}{100} = 0.584$", "A1", "Divided by the total of 100"],
            ["(b) The histogram has its peak near 5 to 10 minutes and a long tail to the right, so it is not symmetrical.", "B1", "Shape, read from the histogram"],
            ["A Normal distribution is symmetrical, so it is not a suitable model.", "B1", "The verdict, tied to that reason"]] },
        { v: "D", t: "A curve for the frequency density", m: 5,
          q: "A histogram shows the lengths, $x$ cm, of 216 leaves. The frequency density is modelled by the curve $y = kx^2(6 - x)$ for $0 \\le x \\le 6$. (a) Show that $k = 2$. (3) (b) Use the model to estimate the number of leaves shorter than 3 cm. (2)",
          steps: [["(a) The total area is the total frequency: $\\int_0^6 kx^2(6 - x)\\,dx = 216$", "M1", "Sets the area equal to $n$"],
            ["$k\\left[2x^3 - \\frac{x^4}{4}\\right]_0^6 = k(432 - 324) = 108k$", "M1", "Expands, integrates and uses both limits"],
            ["$108k = 216 \\Rightarrow k = 2$", "A1*", "Given answer, no errors seen"],
            ["(b) $2\\int_0^3 (6x^2 - x^3)\\,dx = 2\\left(54 - \\frac{81}{4}\\right)$", "M1", "The same integral, limits 0 and 3"],
            ["$= 67.5$, so about 68 leaves.", "A1", "Accept 67 or 68"]],
          trap: "Setting the area equal to 1. That is for probabilities; here it is frequency density." }
      ]
    }, {
      id: "m.box-plots",
      rules: ["A box plot shows five values: the ends of the whiskers, $Q_1$, the median and $Q_3$. Each of the four sections holds 25% of the data.",
        "Range uses the extreme values, outliers included. Interquartile range $= Q_3 - Q_1$.",
        "A whisker stops at the last value that is NOT an outlier; each outlier is a separate cross.",
        "To compare, give one statement about the medians and one about the IQRs (or ranges), both in context.",
        "Skew: compare $Q_2 - Q_1$ with $Q_3 - Q_2$. A longer right side is positive skew."],
      traps: [{ text: "Quoting two medians without saying what they mean for the people or things measured." },
        { text: "Taking the range from whisker to whisker when there is an outlier beyond it." }],
      variations: [
        { v: "A", t: "Read a box plot", m: 3,
          q: "The box plot shows the lengths, in minutes, of the calls made to a helpline one day. The cross marks an outlier. Find (a) the range, (b) the interquartile range, (c) the percentage of calls that lasted between 23 and 31 minutes.",
          fig: boxes([{ min: 12, q1: 19, med: 23, q3: 31, max: 45, out: [58] }], { x: [5, 62], xl: "length of call (minutes)", xt: [12, 19, 23, 31, 45, 58], h: 140 }),
          steps: [["(a) Range $= 58 - 12 = 46$ minutes", "B1", "The outlier is still a data value"],
            ["(b) IQR $= 31 - 19 = 12$ minutes", "B1", "$Q_3 - Q_1$"],
            ["(c) 23 is the median and 31 is $Q_3$, so 25%.", "B1", "One quarter lies in each section"]] },
        { v: "B", t: "Draw a box plot from facts", m: 5,
          q: "The masses, in kg, of the dogs at a show have lowest value 34, range 52, lower quartile 48, interquartile range 15 and a median that is 5 less than the upper quartile. The two highest values are 79 and the maximum. An outlier is a value more than $1.5 \\times$ IQR above $Q_3$ or below $Q_1$. Draw a box plot for these data.",
          steps: [["$Q_3 = 48 + 15 = 63$ and the median is $63 - 5 = 58$.", "B1", "Both values"],
            ["The maximum is $34 + 52 = 86$.", "B1", "Lowest value plus range"],
            ["Fences: $63 + 1.5 \\times 15 = 85.5$ and $48 - 22.5 = 25.5$", "M1", "At least the upper fence worked out"],
            ["$86 > 85.5$, so 86 is an outlier. 34 is not. The right whisker ends at 79.", "A1", "Compared, and a decision made"],
            ["Box 48 to 63 with a line at 58, whiskers to 34 and 79, a cross at 86.", "A1", "All of it, on a labelled scale", boxes([{ min: 34, q1: 48, med: 58, q3: 63, max: 79, out: [86] }], { x: [28, 92], xl: "mass (kg)", xt: [34, 48, 58, 63, 79, 86], h: 140 })]] },
        { v: "C", t: "Compare two box plots", m: 3,
          q: "The box plots show the numbers of steps, in thousands, that a group of nurses and a group of office workers took on one day. (a) Compare the two distributions. (2) (b) A target is set at 7 thousand steps. State the percentage of each group that reached it. (1)",
          fig: boxes([{ min: 6, q1: 10, med: 13, q3: 15, max: 19, lab: "Nurses" }, { min: 2, q1: 3, med: 5, q3: 7, max: 14, lab: "Office workers" }], { x: [0, 20], xl: "steps (thousands)", xt: [2, 3, 5, 7, 10, 13, 15, 19] }),
          steps: [["(a) The nurses' median (13) is higher than the office workers' (5), so nurses typically took more steps.", "B1", "Location, in context"],
            ["The nurses' IQR is 5 and the office workers' is 4, so the nurses' numbers of steps were slightly more varied.", "B1", "Spread, in context"],
            ["(b) Office workers: 25%, since 7 is $Q_3$. Nurses: more than 75%, since $Q_1$ is 10.", "B1", "Both, with the second as an inequality"]] },
        { v: "D", t: "Skew from the quartiles", m: 3,
          q: "The ages of the visitors to a gallery have $Q_1 = 24$, $Q_2 = 29$, $Q_3 = 47$, mean 36.2 and standard deviation 15.8. (a) Describe the skewness of the data, giving a reason. (2) (b) State, with a reason, which average best describes a typical visitor. (1)",
          steps: [["(a) $Q_2 - Q_1 = 5$ and $Q_3 - Q_2 = 18$", "M1", "Or compares the mean 36.2 with the median 29"],
            ["$5 < 18$, so the skew is positive.", "A1", "Direction, with the comparison"],
            ["(b) The median, because the mean is pulled up by the few much older visitors.", "B1", "Not affected by the tail"]] }
      ]
    }, {
      id: "m.cumulative-frequency", title: "Cumulative frequency graphs and frequency polygons", match: "cumulative|polygon",
      rules: ["Plot cumulative frequency at the UPPER boundary of each class; plot a frequency polygon at the midpoints.",
        "Median at $\\frac{n}{2}$, quartiles at $\\frac{n}{4}$ and $\\frac{3n}{4}$, the $p$th percentile at $\\frac{p}{100}n$.",
        "\"More than $x$\" is $n$ minus the reading at $x$.",
        "Two polygons on one grid compare two distributions: the further right, the larger the values; the wider, the more spread out."],
      traps: [{ text: "Plotting or reading cumulative frequency at midpoints." },
        { text: "Giving the position (40th value) as the median instead of reading across to the axis." }],
      variations: [
        { v: "A", t: "Read a cumulative frequency graph", m: 5,
          q: "The graph shows the battery life, $x$ hours, of 80 phones. Points have been joined with straight lines. Use the graph to estimate (a) the median, (1) (b) the interquartile range, (2) (c) the number of phones that lasted longer than 35 hours. (2)",
          fig: joined([{ pts: [[0, 0], [10, 8], [20, 24], [30, 52], [40, 70], [50, 80]] }], { x: [0, 54], y: [0, 88], xl: "battery life x (hours)", yl: "cumulative frequency", xt: [10, 20, 30, 40, 50], yt: [8, 24, 40, 52, 60, 70, 80] }),
          steps: [["(a) At 40 the graph gives about 26 hours.", "B1", "Between 25 and 27"],
            ["(b) $Q_1$ at 20 is about 17.5 and $Q_3$ at 60 is about 34.5", "M1", "Reads at $\\frac{n}{4}$ and $\\frac{3n}{4}$"],
            ["IQR $\\approx 34.5 - 17.5 = 17$ hours", "A1", "Allow 16 to 18"],
            ["(c) At 35 hours the cumulative frequency is 61", "M1", "Halfway between 52 and 70"],
            ["$80 - 61 = 19$ phones", "A1", "Subtracts from the total"]] },
        { v: "B", t: "Compare two frequency polygons", m: 3,
          q: "The frequency polygons show the marks of 60 students in Paper 1 and in Paper 2 of a test. (a) State, with a reason, which paper the students found harder. (2) (b) State why polygons are more useful here than two histograms. (1)",
          fig: joined([{ pts: [[5, 4], [15, 14], [25, 22], [35, 15], [45, 5]], name: "Paper 1", lab: [14, 20] }, { pts: [[5, 1], [15, 5], [25, 12], [35, 24], [45, 18]], name: "Paper 2", lab: [43, 24] }], { x: [0, 52], y: [0, 28], xl: "mark", yl: "frequency", xt: [5, 15, 25, 35, 45], yt: [5, 10, 15, 20, 25] }),
          steps: [["(a) Paper 1's polygon lies further to the left, with its peak at 25 against 35 for Paper 2.", "M1", "A comparison of position"],
            ["So marks were typically lower on Paper 1: it was harder.", "A1", "The conclusion in context"],
            ["(b) Two polygons can be drawn on the same axes and still be read; two histograms would overlap.", "B1", "Comparison is what a polygon is for"]] },
        { v: "C", t: "Percentiles from a cumulative table", m: 4,
          q: "The heights, $h$ cm, of 200 sunflowers are summarised in the table.\n\n| Height | $h < 120$ | $h < 140$ | $h < 150$ | $h < 160$ | $h < 180$ |\n|---|---|---|---|---|---|\n| Cumulative frequency | 10 | 45 | 110 | 160 | 200 |\n\n(a) Find the number of sunflowers with $140 \\le h < 160$. (1) (b) Use linear interpolation to estimate the 90th percentile, and explain what it tells you. (3)",
          steps: [["(a) $160 - 45 = 115$", "B1", "Difference of two cumulative frequencies"],
            ["(b) Position $0.9 \\times 200 = 180$, in the class 160 to 180: $160 + \\frac{180 - 160}{40} \\times 20$", "M1", "The fraction of the class"],
            ["$= 170$ cm", "A1", "cao"],
            ["About 10% of the sunflowers are taller than 170 cm.", "B1", "Or 90% are shorter than 170 cm"]] }
      ]
    }],
    practice: [
      [1, 3, "The times, $t$ seconds, for which 105 people can balance on one leg are grouped as $0 \\le t < 2$ (6 people), $2 \\le t < 5$ (27), $5 \\le t < 8$ (36), $8 \\le t < 12$ (24) and $12 \\le t < 20$ (12). Calculate the five frequency densities and state the modal class.", ["M1: frequency divided by class width for at least two classes", "A1: 3, 9, 12, 6 and 1.5", "B1: $5 \\le t < 8$ (the greatest frequency density)"], { arch: "m.histograms" }],
      [1, 2, "State two pieces of information that a box plot shows but a frequency polygon does not show directly.", ["B1: the median", "B1: the quartiles (or interquartile range), or any outliers"], { arch: "m.box-plots" }],
      [2, 5, "A histogram is drawn for the masses, $m$ grams, of some potatoes. The class $40 \\le m < 45$ contains 14 potatoes and is represented by a bar 2 cm wide and 3.5 cm high.", [], { parts: [
        [3, "The class $45 \\le m < 60$ contains 33 potatoes. Find the width and height of its bar.", ["B1: width $= 6$ cm", "M1: 1 potato is $\\frac{7}{14} = 0.5$ cm², so area $= 33 \\times 0.5 = 16.5$ cm²", "A1: height $= 2.75$ cm"]],
        [2, "The bar for $60 \\le m < 70$ is 4.5 cm high. Find the number of potatoes in this class.", ["M1: area $= 4 \\times 4.5 = 18$ cm², divided by 0.5", "A1: 36"]]
      ], arch: "m.histograms" }],
      [2, 5, "The box plots show the times, in minutes, that a bus was late on weekdays and at weekends.", [], { parts: [
        [2, "Compare the two distributions.", ["B1: the weekday median (6) is greater than the weekend median (3), so the bus is typically later on weekdays", "B1: the weekday IQR (7) is greater than the weekend IQR (3), so weekday lateness is more variable"]],
        [2, "Describe the skewness for weekdays, giving a reason.", ["M1: compares $6 - 4 = 2$ with $11 - 6 = 5$", "A1: positive skew"]],
        [1, "Write down the percentage of weekdays on which the bus was more than 11 minutes late.", ["B1: 25%"]]
      ], arch: "m.box-plots", fig: boxes([{ min: 0, q1: 4, med: 6, q3: 11, max: 20, lab: "Weekdays" }, { min: 0, q1: 2, med: 3, q3: 5, max: 8, lab: "Weekends" }], { x: [-1, 21], xl: "minutes late", xt: [0, 2, 4, 6, 8, 11, 20] }) }],
      [2, 4, "The cumulative frequency graph shows the ages, $x$ years, of the 80 members of a choir.", [], { parts: [
        [2, "Estimate the interquartile range of the ages.", ["M1: reads the graph at 20 and at 60", "A1: about $60 - 36 = 24$ years (allow 22 to 26)"]],
        [2, "Estimate the percentage of members aged over 65.", ["M1: reads about 66 at $x = 65$ and finds $80 - 66 = 14$", "A1: $\\frac{14}{80} = 17.5\\%$ (allow 16% to 19%)"]]
      ], arch: "m.cumulative-frequency", fig: joined([{ pts: [[20, 0], [30, 14], [40, 24], [50, 42], [60, 60], [70, 72], [80, 80]] }], { x: [15, 85], y: [0, 88], xl: "age x (years)", yl: "cumulative frequency", xt: [20, 30, 40, 50, 60, 70, 80], yt: [10, 20, 30, 40, 50, 60, 70, 80] }) }],
      [2, 3, "For a set of 48 marks, a student plots cumulative frequency against the midpoint of each class and joins the points. Explain what is wrong, and describe the effect this has on the estimate of the median.", ["B1: cumulative frequency must be plotted at the upper class boundary (it counts the values BELOW that boundary)", "M1: every point is too far to the left", "A1: so the median read from the graph is too small"], { arch: "m.cumulative-frequency" }],
      [3, 8, "A histogram of the daily profits, $x$ hundred pounds, of a café over 128 days is modelled by the frequency density curve $y = k(x - 1)(9 - x)$, $1 \\le x \\le 9$.", [], { parts: [
        [4, "Use algebraic integration to show that $k = \\frac{3}{2}$. Solutions relying entirely on calculator technology are not acceptable.", ["M1: expands to $-x^2 + 10x - 9$ and sets $k\\int_1^9 (-x^2 + 10x - 9)\\,dx = 128$", "M1: integrates to $-\\frac{x^3}{3} + 5x^2 - 9x$ (at least two terms correct)", "A1: $81 - \\left(-\\frac{13}{3}\\right) = \\frac{256}{3}$", "A1*: $k = 128 \\times \\frac{3}{256} = \\frac{3}{2}$ (cso)"]],
        [1, "Write down the median daily profit according to the model, giving a reason.", ["B1: £500, as the curve is symmetrical about $x = 5$"]],
        [2, "Estimate the number of days on which the profit was more than £700.", ["M1: $\\frac{3}{2}\\int_7^9 (-x^2 + 10x - 9)\\,dx$", "A1: 20"]],
        [1, "Give one limitation of the model.", ["B1: it gives no chance of a profit below £100 or above £900 (or of a loss)"]]
      ], arch: "m.histograms" }],
      [3, 8, "The histogram for the times, $T$ minutes, that visitors spent in a shop has these frequency densities, where $p$ is a constant.\n\n| Time | 0–10 | 10–20 | 20–25 | 25–40 | 40–60 |\n|---|---|---|---|---|---|\n| Frequency density | 0.8 | 2.6 | $p$ | 1.2 | 0.4 |\n\nThe probability that a visitor chosen at random spent less than 20 minutes in the shop is 0.4.", [], { parts: [
        [3, "Find the value of $p$.", ["M1: the frequencies are 8, 26, $5p$, 18 and 8, a total of $60 + 5p$", "M1: $\\frac{34}{60 + 5p} = 0.4$", "A1: $p = 5$"]],
        [3, "Estimate the probability that a visitor spent between 15 and 30 minutes in the shop.", ["M1: $5 \\times 2.6 + 25 + 5 \\times 1.2$", "M1: divides their 44 by their 85", "A1: 0.518 (awrt)"]],
        [2, "Use linear interpolation to estimate the median time.", ["M1: $20 + \\frac{42.5 - 34}{25} \\times 5$", "A1: 21.7 minutes"]]
      ], arch: "m.histograms" }]
    ]
  };

  /* ================= S2.2 Scatter diagrams, regression and correlation ================= */
  L["S2.2"] = {
    archetypes: [{
      id: "m.correlation",
      rules: ["\"Describe\" wants the type: positive, negative or none, with strong or weak if asked. \"Interpret\" wants a sentence in context: as … increases, … tends to …",
        "The explanatory variable is the one that is controlled or that influences the other. It goes on the horizontal axis.",
        "Correlation does not show causation: both variables may depend on a third.",
        "$r$ measures how close the points lie to a STRAIGHT line. $r = \\pm 1$ means exactly on one.",
        "If the points form separate groups, say so: one line for all of them is not suitable."],
      traps: [{ text: "Writing \"negative skew\" for negative correlation." },
        { text: "Interpreting correlation as \"$x$ causes $y$ to rise\". Say \"tends to\"." },
        { text: "Swapping the variables. The response is what you want to predict." }],
      variations: [
        { v: "A", t: "Describe and interpret", m: 3,
          q: "The scatter diagram shows the age, $a$ years, and the resale price, £$p$ thousand, of nine second-hand cars of the same model. (a) Describe the correlation. (1) (b) Interpret the correlation in context. (1) (c) State, with a reason, which is the explanatory variable. (1)",
          fig: scatter([[3, 19], [5, 18], [6, 15.5], [8, 16], [10, 13], [12, 12.5], [13, 10], [15, 10.5], [18, 7]], { x: [0, 20], y: [0, 22], xl: "age a (years)", yl: "price p (£ thousand)", xt: [5, 10, 15], yt: [5, 10, 15, 20] }),
          steps: [["(a) Strong negative correlation.", "B1", "Negative is the mark"],
            ["(b) As the age of a car increases, its resale price tends to fall.", "B1", "Both variables, in words"],
            ["(c) Age, because the price depends on the age and not the other way round.", "B1", "Variable and reason together"]] },
        { v: "B", t: "Correlation without causation", m: 3,
          q: "For 60 towns, a journalist finds a product moment correlation coefficient of 0.87 between the number of dentists and the number of car accidents in a year. She writes, \"More dentists lead to more accidents.\" (a) Explain what the value 0.87 shows. (1) (b) Comment on the journalist's claim, suggesting a better explanation. (2)",
          steps: [["(a) There is strong positive (linear) correlation: towns with more dentists tend to have more accidents.", "B1", "Strength and direction, or the context sentence"],
            ["(b) The claim is not justified: correlation does not imply causation.", "B1", "A clear verdict"],
            ["Both numbers depend on the population of the town. A larger town has more dentists and more cars.", "B1", "A sensible third variable"]] },
        { v: "C", t: "Two groups on one diagram", m: 4,
          q: "The scatter diagram shows the length, $x$ cm, and the mass, $y$ grams, of 12 fish caught in a lake. The fish are of two species. (a) Describe the correlation shown by all 12 points taken together. (1) (b) Explain why one regression line for all 12 points would not be suitable. (2) (c) Suggest how the data should be analysed. (1)",
          fig: scatter([[2, 31], [3, 34], [4, 36], [5, 37], [6, 41], [7, 42], [9, 12], [10, 14], [11, 15], [12, 19], [13, 20], [14, 23]], { x: [0, 16], y: [0, 48], xl: "length x (cm)", yl: "mass y (g)", xt: [2, 4, 6, 8, 10, 12, 14], yt: [10, 20, 30, 40] }),
          steps: [["(a) Negative correlation.", "B1", "The overall pattern only"],
            ["(b) The points form two separate groups,", "B1", "What the diagram shows"],
            ["and within each group the mass INCREASES with length, which a single falling line would hide.", "B1", "Why it matters"],
            ["(c) Separate the two species and find a regression line for each.", "B1", "Treat the sections as different populations"]] },
        { v: "D", t: "Is a straight line suitable?", m: 3,
          q: "A cyclist's power, $W$ watts, was recorded at speeds, $v$ m s⁻¹, from 2 to 14. The scatter diagram rises slowly at first and then more and more steeply. The product moment correlation coefficient is 0.94. (a) A student says that because 0.94 is close to 1 a linear model must be the best one. Explain why he is wrong. (2) (b) State how you could test whether a model of the form $W = av^n$ fits the data. (1)",
          steps: [["(a) The scatter diagram shows a curve: the points bend away from a straight line in a regular way.", "B1", "Uses the diagram"],
            ["A high value of $r$ shows that a line is a fairly good fit, but a non-linear model could fit better.", "B1", "What $r$ does not tell you"],
            ["(b) Plot $\\log W$ against $\\log v$ and see whether the points lie close to a straight line.", "B1", "Or find the correlation coefficient of the logs"]] }
      ]
    }, {
      id: "m.regression-line", title: "Interpret and use a regression line", match: "regression",
      rules: ["Gradient: \"for each extra 1 [unit of $x$], [$y$] increases or decreases by [number] [units], on average\".",
        "Intercept: the value of $y$ when $x = 0$. Say whether $x = 0$ is inside the data.",
        "Units of a gradient: units of $y$ per unit of $x$.",
        "A prediction inside the range of the data (interpolation) is reliable if the correlation is strong. Outside it (extrapolation) it is not.",
        "A line of $y$ on $x$ predicts $y$ from $x$, never $x$ from $y$."],
      traps: [{ text: "Interpreting a gradient with no number. The value has to appear in the sentence." },
        { text: "Writing \"extrapolation\" with no range. Say which values the data covered." }],
      variations: [
        { v: "A", t: "Interpret the gradient and the intercept", m: 3,
          q: "A café records the number of hot drinks sold, $d$, and the midday temperature, $t$ °C, on 40 days when $4 \\le t \\le 26$. The regression line is $d = 412 - 9.6t$. (a) Interpret the value 9.6 in this context. (1) (b) Interpret the value 412 in this context, and comment on its reliability. (2)",
          steps: [["(a) For each 1 °C rise in the midday temperature, about 9.6 fewer hot drinks are sold, on average.", "B1", "Number, direction and context"],
            ["(b) 412 is the number of hot drinks the line predicts for a day when the midday temperature is 0 °C.", "B1", "$t = 0$ in words"],
            ["0 °C is below the lowest temperature in the data (4 °C), so this is extrapolation and may not be reliable.", "B1", "Verdict with the range"]] },
        { v: "B", t: "Predictions you can trust and those you cannot", m: 5,
          q: "For the café with regression line $d = 412 - 9.6t$, based on days with $4 \\le t \\le 26$: (a) estimate the number of hot drinks sold when the midday temperature is 15 °C, and comment on the reliability of your estimate. (2) (b) Explain what is wrong with using the line for a day at 45 °C. (2) (c) The owner wants to estimate the temperature on a day when 250 hot drinks were sold. Explain why she should not use this line. (1)",
          steps: [["(a) $d = 412 - 9.6 \\times 15 = 268$", "B1", "cao"],
            ["15 is within $4 \\le t \\le 26$, so this is interpolation and should be reliable.", "B1", "Reason and verdict"],
            ["(b) 45 °C is outside the range of the data, so this is extrapolation.", "B1", "Names the problem"],
            ["The line gives $412 - 9.6 \\times 45 = -20$, and a negative number of drinks is impossible.", "B1", "Shows the model fails there"],
            ["(c) It is the regression line of $d$ on $t$, so it should be used only to predict $d$ from $t$.", "B1", "The direction of the prediction"]] },
        { v: "C", t: "Change over an interval, with units", m: 3,
          q: "The mass, $m$ grams, of a seedling after four weeks and the amount of feed it was given, $f$ mg, are modelled by $m = 18.5 + 0.64f$ for $10 \\le f \\le 50$. (a) State the units of the gradient. (1) (b) One seedling is given 15 mg more feed than another. Use the model to estimate the difference in their masses. (2)",
          steps: [["(a) Grams per milligram (g mg⁻¹).", "B1", "$y$-units per $x$-unit"],
            ["(b) $0.64 \\times 15$", "M1", "The gradient times the change: the 18.5 cancels"],
            ["$= 9.6$ grams", "A1", "The one given more feed is heavier"]],
          trap: "$18.5 + 0.64 \\times 15 = 28.1$ is a mass, not a difference in mass." },
        { v: "D", t: "Build the line from facts", m: 4,
          q: "The temperature, $T$ °C, of the water in a lake is modelled by $T = a + bd$, where $d$ metres is the depth and $0 \\le d \\le 30$. On average the temperature falls by 1.8 °C for each extra 4 m of depth, and at a depth of 10 m it is 13.5 °C. (a) Find the values of $a$ and $b$. (3) (b) Interpret the value of $a$. (1)",
          steps: [["(a) $b = -\\frac{1.8}{4} = -0.45$", "B1", "Negative: the temperature falls"],
            ["$13.5 = a - 0.45 \\times 10$", "M1", "Uses the known point with their $b$"],
            ["$a = 18$", "A1", "So $T = 18 - 0.45d$"],
            ["(b) The model gives 18 °C as the temperature at the surface of the lake.", "B1", "$d = 0$ is in the range, so this makes sense"]] }
      ]
    }, {
      id: "m.log-model", title: "A line between logarithms: find the curve", match: "log coding|change of variable|logarithm",
      rules: ["$y = ax^n$ gives $\\log y = \\log a + n\\log x$: plot $\\log y$ against $\\log x$. The gradient is $n$, the intercept is $\\log a$.",
        "$y = kb^x$ gives $\\log y = \\log k + x\\log b$: plot $\\log y$ against $x$. The gradient is $\\log b$, the intercept is $\\log k$.",
        "To undo $\\log_{10}$, raise 10 to the power. $10^{p + q} = 10^p \\times 10^q$, so the constant multiplies.",
        "Keep the unrounded constants for a prediction, and quote $a$, $b$ or $k$ to 3 significant figures."],
      traps: [{ text: "Writing $10^{c + mx}$ as $10^c + 10^{mx}$." },
        { text: "Giving the intercept itself as $a$ instead of $10^{\\text{intercept}}$." }],
      variations: [
        { v: "A", t: "A power law, $y = ax^n$", m: 4,
          q: "The power output, $P$ kilowatts, of a wind turbine and the wind speed, $v$ m s⁻¹, are coded with $x = \\log_{10} v$ and $y = \\log_{10} P$. The regression line is $y = 0.35 + 2.9x$. (a) Show that $P = av^n$, stating the values of $a$ and $n$. (3) (b) Estimate the power output when $v = 8$. (1)",
          steps: [["(a) $\\log_{10} P = 0.35 + 2.9\\log_{10} v = 0.35 + \\log_{10} v^{2.9}$", "M1", "Substitutes the coding and uses the power law"],
            ["$P = 10^{0.35} \\times v^{2.9}$", "M1", "Raises 10 to both sides, the terms becoming a product"],
            ["$a = 2.24$ (3 s.f.), $n = 2.9$", "A1", "Both values"],
            ["(b) $P = 10^{0.35} \\times 8^{2.9} = 931$ kilowatts", "B1", "awrt 930 (2.24 gives 932)"]] },
        { v: "B", t: "Exponential decay, $y = kb^x$", m: 5,
          q: "The value, £$V$, of a machine $t$ months after it was bought is coded by $y = \\log_{10} V$. For $0 \\le t \\le 24$ the regression line of $y$ on $t$ is $y = 4.26 - 0.052t$. (a) Find $V$ in terms of $t$, in the form $V = kb^t$. (3) (b) Interpret your values of $k$ and $b$. (2)",
          steps: [["(a) $V = 10^{4.26 - 0.052t}$", "M1", "Undoes the logarithm"],
            ["$= 10^{4.26} \\times \\left(10^{-0.052}\\right)^t$", "M1", "Splits into a constant and a base to the power $t$"],
            ["$V = 18\\,200 \\times 0.887^t$", "A1", "Both to 3 s.f."],
            ["(b) $k$: the model gives a value of about £18 200 when the machine was new.", "B1", "$t = 0$"],
            ["$b$: each month the machine keeps 88.7% of its value, so it loses about 11.3% a month.", "B1", "A multiplier, not £0.887"]] },
        { v: "C", t: "From two points on the line", m: 6,
          q: "The mass, $m$ grams, and the length, $L$ cm, of a type of fish are related by $m = aL^n$. The graph of $\\log_{10} m$ against $\\log_{10} L$ is a straight line through $(0.6, 0.11)$ and $(1.4, 2.51)$. (a) Find the values of $n$ and $a$. (4) (b) Estimate the mass of a fish of length 12 cm. (1) (c) Comment on the reliability of your estimate, given that the fish measured were between 5 cm and 20 cm long. (1)",
          steps: [["(a) $n = \\frac{2.51 - 0.11}{1.4 - 0.6}$", "M1", "The gradient is $n$"],
            ["$n = 3$", "A1", "cao"],
            ["$0.11 = \\log_{10} a + 3 \\times 0.6 \\Rightarrow \\log_{10} a = -1.69$", "M1", "Uses a point to find the intercept"],
            ["$a = 10^{-1.69} = 0.0204$", "A1", "awrt 0.0204"],
            ["(b) $m = 10^{-1.69} \\times 12^3 = 35.3$ grams", "B1", "awrt 35.3"],
            ["(c) 12 cm is within the range of lengths measured, so the estimate should be reliable.", "B1", "Interpolation"]] }
      ]
    }],
    practice: [
      [1, 2, "For 15 weather stations the product moment correlation coefficient between height above sea level and mean annual temperature is $-0.82$. Describe the correlation, and interpret it in context.", ["B1: (strong) negative correlation", "B1: stations that are higher above sea level tend to have lower mean annual temperatures"], { arch: "m.correlation" }],
      [1, 3, "A printer charges for leaflets. For orders of 100 to 1000 leaflets, the regression line of the cost, £$C$, on the number of leaflets, $n$, is $C = 14.2 + 0.085n$.", [], { parts: [
        [1, "Interpret the gradient.", ["B1: each extra leaflet costs £0.085 (8.5p) more, on average"]],
        [1, "Interpret the intercept.", ["B1: a fixed charge of £14.20, before any leaflets are printed"]],
        [1, "Estimate the cost of 300 leaflets.", ["B1: £39.70"]]
      ], arch: "m.regression-line" }],
      [2, 5, "A teacher records the number of hours, $h$, that each of 12 students slept and the number of errors, $e$, they made in a typing test the next morning. The hours of sleep ranged from 4 to 9. The regression line of $e$ on $h$ is $e = 31.5 - 2.7h$.", [], { parts: [
        [1, "State, with a reason, which variable is the response variable.", ["B1: the number of errors, because it is thought to depend on the hours of sleep"]],
        [2, "Estimate the number of errors for a student who slept 7 hours, and comment on the reliability of the estimate.", ["B1: $31.5 - 18.9 = 12.6$, so about 13 errors", "B1: 7 is within the data (4 to 9), so it is interpolation and should be reliable"]],
        [2, "Explain why the model cannot be correct for a student who slept 12 hours.", ["B1: 12 is outside the range of the data, so this is extrapolation", "B1: it gives $31.5 - 32.4 = -0.9$, a negative number of errors"]]
      ], arch: "m.regression-line" }],
      [2, 3, "The diagram shows the engine size and the fuel consumption of nine vehicles: six cars and three motorcycles, which are the three points on the left. A student finds a correlation coefficient of $-0.30$ for all nine points and concludes that engine size has little to do with fuel consumption. Comment on this conclusion.", ["B1: the points form two distinct groups, the motorcycles and the cars", "B1: within each group there is strong negative correlation: a larger engine goes with fewer kilometres per litre", "B1: so the conclusion is not justified; the two types of vehicle should be considered separately"], { arch: "m.correlation", fig: scatter([[0.4, 19], [0.6, 17], [0.8, 14.5], [1.2, 27], [1.5, 24.5], [1.8, 22.5], [2.2, 18.5], [2.6, 16], [3, 12]], { x: [0, 3.4], y: [0, 32], xl: "engine size (litres)", yl: "fuel consumption (km per litre)", xt: [0.5, 1, 1.5, 2, 2.5, 3], yt: [10, 20, 30] }) }],
      [2, 5, "The number of members, $N$, of an online group $t$ days after it started is modelled by $N = kb^t$. A plot of $\\log_{10} N$ against $t$ for $0 \\le t \\le 30$ gives the regression line $\\log_{10} N = 1.35 + 0.018t$.", [], { parts: [
        [3, "Find the values of $k$ and $b$ to 3 significant figures.", ["M1: $N = 10^{1.35 + 0.018t}$", "M1: $N = 10^{1.35} \\times \\left(10^{0.018}\\right)^t$", "A1: $k = 22.4$ and $b = 1.04$"]],
        [2, "Find the number of days the model predicts for the group to reach 100 members, and state whether this prediction is reliable.", ["B1: $2 = 1.35 + 0.018t \\Rightarrow t = 36.1$, so about 36 or 37 days", "B1: not reliable, as this is outside $0 \\le t \\le 30$"]]
      ], arch: "m.log-model" }],
      [2, 3, "A newspaper reports that children who own more books score higher marks in reading tests, and says that every child should be given ten books \"to raise their marks\". Comment on this, using the idea of correlation.", ["B1: the report shows a (positive) correlation between the number of books and the marks", "B1: correlation does not imply causation, so giving books need not raise marks", "B1: a sensible third factor, e.g. children with more books may have parents who read with them more often"], { arch: "m.correlation" }],
      [3, 7, "A shop records the price, £$x$, of a game and the number, $y$, sold each week, for prices from £10 to £60. The data are coded with $X = \\log_{10} x$ and $Y = \\log_{10} y$. The product moment correlation coefficient between $x$ and $y$ is $-0.81$ and between $X$ and $Y$ it is $-0.99$. The regression line is $Y = 2.88 - 0.41X$.", [], { parts: [
        [1, "Explain what the two correlation coefficients suggest about the relationship between $x$ and $y$.", ["B1: the logs lie much closer to a straight line, so a power law $y = ax^n$ is a better model than a linear one"]],
        [3, "Find $y$ in the form $y = ax^n$.", ["M1: $\\log_{10} y = 2.88 + \\log_{10} x^{-0.41}$", "M1: $y = 10^{2.88} \\times x^{-0.41}$", "A1: $y = 759x^{-0.41}$ (awrt 759)"]],
        [2, "The price of a game is doubled. Find the percentage decrease in the number sold, according to the model.", ["M1: multiplies by $2^{-0.41}$ ($= 0.7526\\ldots$)", "A1: a 24.7% decrease (awrt 25%)"]],
        [1, "The manager uses the model to predict the sales of a game priced at £2. Comment on this.", ["B1: £2 is outside the range £10 to £60, so this is extrapolation and may be unreliable"]]
      ], arch: "m.log-model" }],
      [3, 7, "Two taxi firms operate in a town. For journeys from 2 km to 15 km, the regression line of the fare, £$F$, on the distance, $s$ km, is $F = 3.20 + 1.45s$ for firm A and $F = 5.00 + 1.20s$ for firm B.", [], { parts: [
        [2, "Interpret the two gradients to compare the firms.", ["B1: firm A charges £1.45 and firm B £1.20 for each extra kilometre, on average", "B1: so firm A's fares rise more quickly with distance"]],
        [3, "Find the distance for which the two models give the same fare, and state which firm is cheaper for longer journeys.", ["M1: $3.20 + 1.45s = 5.00 + 1.20s$", "A1: $s = 7.2$ km", "A1: firm B is cheaper for journeys longer than 7.2 km"]],
        [2, "Amir says that the models show how much an 80 km journey to the airport costs with each firm. Give two reasons why he may be wrong.", ["B1: 80 km is far outside the range 2 km to 15 km, so it is extrapolation", "B1: a regression line gives an average, so a particular fare may differ / there may be a fixed fare to the airport"]]
      ], arch: "m.regression-line" }]
    ]
  };

})();

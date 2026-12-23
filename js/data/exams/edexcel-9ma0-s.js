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
      [1, 3, "", [], { parts: [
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

})();

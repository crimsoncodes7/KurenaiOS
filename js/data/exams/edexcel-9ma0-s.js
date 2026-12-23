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
  /* a long name for the x axis, written so that it ends at the right-hand
     edge (the axis's own label starts there and would run out of the figure) */
  function named(f, name, at) {
    if (String(name || "").length < 5) return f;
    f.axes.x = "";
    f.items.push({ text: [f.x[1], at == null ? f.y[0] + (f.y[1] - f.y[0]) * 15 / f.h : at], t: name, pos: "w", size: 11, c: "text2", i: true, off: 0 });
    return f;
  }
  /* a histogram: bars [[from, to, height]…]; hl = indexes to pick out */
  function hist(bars, o) {
    return named({ x: o.x, y: o.y, w: o.w || 480, h: o.h || 260, axes: { x: o.xl || "x", y: o.yl == null ? "frequency density" : o.yl, xt: o.xt, yt: o.yt || [] },
      items: bars.map(function (b, i) { var on = o.hl && o.hl.indexOf(i) >= 0; return { poly: [[b[0], 0], [b[1], 0], [b[1], b[2]], [b[0], b[2]]], fill: on ? "accent2" : "accent", alpha: on ? 0.42 : 0.22, c: on ? "accent2" : "accent", w: 1.4 }; }).concat(o.extra || []), cap: o.cap }, o.xl, o.xy);
  }
  /* box plots on one scale: rows [{min, q1, med, q3, max, out, lab}] */
  function boxes(rows, o) {
    var n = rows.length, it = [];
    rows.forEach(function (r, i) {
      var y = (n - i) * 2 - 1.2;
      it.push({ boxplot: { min: r.min, q1: r.q1, med: r.med, q3: r.q3, max: r.max, out: r.out || [] }, y: y, h: 0.5, c: i ? "accent2" : "accent" });
      if (r.lab) it.push({ text: [o.x[0], y + 0.95], t: r.lab, pos: "e", size: 12, c: "text2", off: 2 });
    });
    return named({ x: o.x, y: [0, n * 2 + 0.2], w: o.w || 480, h: o.h || 60 + n * 60, axes: { x: o.xl, y: "", xt: o.xt, yt: [] }, items: it, cap: o.cap }, o.xl);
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
    return named({ x: o.x, y: o.y, w: o.w || 480, h: o.h || 260, axes: { x: o.xl, y: o.yl, xt: o.xt, yt: o.yt }, items: it.concat(o.extra || []), cap: o.cap }, o.xl);
  }
  function scatter(pts, o) {
    return named({ x: o.x, y: o.y, w: o.w || 440, h: o.h || 240, axes: { x: o.xl, y: o.yl, xt: o.xt, yt: o.yt },
      items: pts.map(function (p) { return { pt: p, r: 3.4, c: "accent" }; }).concat(o.extra || []), cap: o.cap }, o.xl);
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
    return named({ x: [lo, hi], y: [0, 1.15], w: o.w || 460, h: o.h || 190, axes: { x: o.xl || "x", y: "", xt: o.xt || [mu - 2 * sd, mu - sd, mu, mu + sd, mu + 2 * sd], yt: [] },
      items: (sh || []).map(function (s) { return { shade: { fn: f, from: Math.max(lo, s[0]), to: Math.min(hi, s[1]) }, c: "accent2", alpha: 0.4 }; })
        .concat([{ fn: f, from: lo, to: hi, c: "accent", w: 2.2 }], (vl || []).map(function (v) { return { vline: v[0], label: v[1], c: "text2" }; })), cap: o.cap }, o.xl, 0.3);
  }

  /* ================= S1.1 Populations, samples and sampling ================= */
  L["S1.1"] = {
    archetypes: [{
      id: "m.sampling",
      rules: ["\"Describe how\" is marked on ingredients: a numbered list (sampling frame), random numbers, the number from each group. Write each one as its own sentence.",
        "Stratified and quota samples both use proportional numbers. Stratified picks at random from a list; quota takes whoever is available until each group is full.",
        "Systematic: work out $k = \\frac{\\text{population}}{\\text{sample}}$, start at a RANDOM place from 1 to $k$, then take every $k$th.",
        "A reason must belong to this situation: say who would be missed, or why no list exists. \"It is biased\" on its own earns nothing.",
        "With no sampling frame you cannot take a simple random or a stratified sample, so the answer is usually quota or opportunity."],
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
          q: "Four columns copied from the large data set for Heathrow, July 2015, have lost their headings. Three of the columns begin as follows. No value anywhere in column P is greater than 8.\n\n| Column | Day 1 | Day 2 | Day 3 | Day 4 |\n|---|---|---|---|---|\n| P | 7 | 3 | 8 | 5 |\n| Q | 1013 | 1016 | 1009 | 1011 |\n| R | 2700 | 1900 | 3100 | 2400 |\n\nUsing your knowledge of the large data set, name the variable in each column and state its units.",
          steps: [["P: Daily Mean Total Cloud Cover, in oktas. Whole numbers from 0 to 8.", "B1", "Name and unit"],
            ["Q: Daily Mean Pressure, in hPa. Values near 1000 to 1030.", "B1", "Name and unit"],
            ["R: Daily Mean Visibility, in decametres (Dm). 2700 Dm is 27 km.", "B1", "Name and unit; metres is wrong"]] },
        { v: "B", t: "Clean the rainfall, then use it", m: 4,
          q: "The Daily Total Rainfall, in mm, recorded at one UK station on 12 days was as follows.\n\ntr, 0, 2.6, n/a, tr, 0.4, 7.2, 0, n/a, 1.8, 3.0, 0\n\n(a) Explain how the data must be cleaned before a mean can be calculated. (2) (b) Calculate the mean daily rainfall for the cleaned data. (2)",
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
      [1, 3, "A raffle is held at a school fair.", [], { parts: [
        [1, "Tickets numbered 1 to 500 are put in a drum, mixed, and 20 are taken out without looking. Name this sampling method.", ["B1: simple random sampling"]],
        [2, "The 500 tickets are instead laid out in order, one of the first 25 is chosen at random, and every 25th ticket after it is taken. Name this method and give one advantage it has over the first.", ["B1: systematic sampling", "B1: quick to use / spreads the sample evenly through the list / no need to generate 20 random numbers"]]
      ], arch: "m.sampling" }],
      [2, 4, "A museum has 355 volunteers: 152 guides, 118 in the shop and 85 in the archive. A stratified sample of 50 is needed.", [], { parts: [
        [2, "Calculate the number to be sampled from each group.", ["M1: a correct expression for one group, e.g. $\\frac{152}{355} \\times 50 = 21.4\\ldots$", "A1: 21 guides, 17 in the shop and 12 in the archive (total 50)"]],
        [2, "Describe how the volunteers from the archive should be chosen.", ["B1: number the archive volunteers from 1 to 85", "B1: use random numbers to choose 12 different ones (ignoring repeats)"]]
      ], arch: "m.sampling" }],
      [2, 3, "A council wants to know what residents think of a new park. One officer plans to telephone every 30th name in the telephone directory, starting from a name chosen at random from the first 30. Name the method, and give one advantage and one disadvantage of it in this context.", ["B1: systematic sampling", "B1: advantage, e.g. quick and simple for a long list / spread through the whole directory", "B1: disadvantage in context, e.g. residents who are not in the directory (many have only a mobile phone) can never be chosen"], { arch: "m.sampling" }],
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
          q: "The times, $t$ minutes, taken by 120 people to finish a fun run are summarised below.\n\n| Time | $20 \\le t < 25$ | $25 \\le t < 28$ | $28 \\le t < 30$ | $30 \\le t < 35$ | $35 \\le t < 45$ |\n|---|---|---|---|---|---|\n| Frequency | 18 | 24 | 30 | 36 | 12 |\n\nOn a histogram of these times, the bar for $25 \\le t < 28$ is 1.5 cm wide and 6 cm high. Find the width and the height of the bar for $30 \\le t < 35$.",
          steps: [["3 minutes is 1.5 cm, so 5 minutes is $5 \\times 0.5 = 2.5$ cm wide.", "B1", "The horizontal scale: 0.5 cm a minute"],
            ["Known bar: area $1.5 \\times 6 = 9$ cm² for 24 people, so one person is $\\frac{9}{24} = 0.375$ cm². The new bar has area $36 \\times 0.375 = 13.5$ cm².", "M1", "Area in proportion to frequency"],
            ["Height $= \\frac{13.5}{2.5} = 5.4$ cm", "A1", "Area divided by THEIR width"]],
          methods: [{ name: "Area per person", rec: true, when: "Always works, and it is the clearest to mark.", lines: [["$24$ people $\\to 9$ cm², so $36 \\to 13.5$ cm²", "M1"], ["$13.5 \\div 2.5 = 5.4$ cm", "A1"]] },
            { name: "Frequency densities", when: "Quick when the densities are easy numbers.", lines: [["Densities $\\frac{24}{3} = 8$ and $\\frac{36}{5} = 7.2$; heights are in the same ratio, $\\frac{7.2}{8} \\times 6$", "M1"], ["$= 5.4$ cm", "A1"]], slip: "Using the ratio of the frequencies, $\\frac{36}{24}$, instead of the densities." }] },
        { v: "B", t: "A histogram with no vertical scale", m: 4,
          q: "The histogram shows the distances, $d$ metres, thrown by a group of students. The vertical scale is missing. Given that 28 students threw more than 30 m, (a) show that there are 68 students in the group, (2) (b) estimate the number of students who threw between 22 m and 32 m. (2)",
          fig: hist([[10, 20, 2], [20, 25, 7], [25, 30, 9], [30, 40, 5], [40, 60, 1]], { x: [5, 64], y: [0, 10], xl: "distance d (m)", xy: 1.7, yl: "", xt: [10, 20, 25, 30, 40, 60], yt: [1, 2, 3, 4, 5, 6, 7, 8, 9], cap: "The vertical axis is marked in grid squares only: the frequency density scale is not given." }),
          steps: [["(a) In grid units, the area over 30 m is $10 \\times 5 + 20 \\times 1 = 70$, so one student is $\\frac{70}{28} = 2.5$ units.", "M1", "Known frequency matched to its area"],
            ["Total area $= 20 + 35 + 45 + 50 + 20 = 170$ and $\\frac{170}{2.5} = 68$ students.", "A1*", "All five areas shown, given answer reached"],
            ["(b) Area from 22 to 32 $= 3 \\times 7 + 5 \\times 9 + 2 \\times 5 = 76$", "M1", "Part bars at both ends, the whole bar between"],
            ["$\\frac{76}{2.5} = 30.4$, so about 30 students.", "A1", "Accept 30 or 30.4"]] },
        { v: "C", t: "A probability, then a comment on a Normal model", m: 4,
          q: "The waiting times, $T$ minutes, of 100 customers at a garage are shown on a histogram with these frequency densities.\n\n| Time (min) | 0–5 | 5–10 | 10–20 | 20–30 | 30–60 |\n|---|---|---|---|---|---|\n| Frequency density | 1.6 | 4.2 | 3.8 | 2.4 | 0.3 |\n\n(a) Use these densities to estimate $P(8 < T < 25)$. (2) (b) The manager suggests that $T$ is Normally distributed. Comment on this suggestion. (2)",
          steps: [["(a) Frequency $= 2 \\times 4.2 + 10 \\times 3.8 + 5 \\times 2.4 = 8.4 + 38 + 12 = 58.4$", "M1", "Width used $\\times$ density for each part"],
            ["$P(8 < T < 25) \\approx \\frac{58.4}{100} = 0.584$", "A1", "Divided by the total of 100"],
            ["(b) The histogram has its peak near 5 to 10 minutes and a long tail to the right, so it is not symmetrical.", "B1", "Shape, read from the histogram"],
            ["A Normal distribution is symmetrical, so it is not a suitable model.", "B1", "The verdict, tied to that reason"]] },
        { v: "D", t: "A curve for the frequency density", m: 5,
          q: "The lengths, $x$ cm, of 216 leaves are grouped and put on a histogram. The frequency density is modelled by the curve $y = kx^2(6 - x)$ for $0 \\le x \\le 6$. (a) Show that $k = 2$. (3) (b) Use the model to estimate the number of leaves shorter than 3 cm. (2)",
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
        "A whisker stops at the last value that is NOT an outlier (Edexcel also accepts the outlier limit itself); each outlier is a separate cross.",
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
            ["Box 48 to 63 with a line at 58, whiskers to 34 and 79, a cross at 86.", "A1", "All of it, on a labelled scale. A right whisker that ends at the limit, 85.5, also scores", boxes([{ min: 34, q1: 48, med: 58, q3: 63, max: 79, out: [86] }], { x: [28, 92], xl: "mass (kg)", xt: [34, 48, 58, 63, 79, 86], h: 140 })]] },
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
            ["$80 - 61 = 19$ phones", "A1", "Subtracts from the total; allow 18 to 20"]] },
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
      [1, 2, "State two pieces of information that can be read directly from a box plot but not from a frequency polygon.", ["B1: the median", "B1: the quartiles (or interquartile range), or any outliers"], { arch: "m.box-plots" }],
      [2, 5, "The masses, $m$ grams, of some potatoes are put on a histogram. The class $40 \\le m < 45$ contains 14 potatoes and is represented by a bar 2 cm wide and 3.5 cm high.", [], { parts: [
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

  /* ================= S2.3 Central tendency, variation and standard deviation ================= */
  L["S2.3"] = {
    archetypes: [{
      id: "m.mean-sd",
      rules: ["$\\bar{x} = \\frac{\\sum x}{n}$ and $\\sigma = \\sqrt{\\frac{\\sum x^2}{n} - \\bar{x}^2}$. Write the numbers in the formula first: that line is the method mark.",
        "In a table use $\\sum fx$, $\\sum fx^2$ and $\\sum f$; for grouped data $x$ is the midpoint, so the answers are estimates.",
        "Use the unrounded mean inside the square root.",
        "To combine two groups, or to correct a value, go back to $\\sum x$ and $\\sum x^2$. Never average two standard deviations.",
        "In a comparison: the mean says who is higher, the standard deviation says who is more consistent."],
      traps: [{ text: "Stopping at the variance. Look for the square root before you write the answer." },
        { text: "Confusing $\\sum x^2$ with $\\left(\\sum x\\right)^2$." },
        { text: "Taking the average of the two means when the groups have different sizes." }],
      variations: [
        { v: "A", t: "From the sums, then compare", m: 5,
          q: "The journey times, $x$ minutes, of 40 people who travel to work by train are summarised by $\\sum x = 1864$ and $\\sum x^2 = 90\\,212$. (a) Find the mean and the standard deviation of these times. (3) (b) The times of people who travel by car have mean 38.2 minutes and standard deviation 14.5 minutes. Compare the times of the two groups. (2)",
          steps: [["(a) $\\bar{x} = \\frac{1864}{40} = 46.6$ minutes", "B1", "cao"],
            ["$\\sigma = \\sqrt{\\frac{90\\,212}{40} - 46.6^2}$", "M1", "The full expression, with the root"],
            ["$= 9.15$ minutes", "A1", "awrt 9.15 (or $s = 9.27$)"],
            ["(b) $46.6 > 38.2$, so train journeys took longer on average.", "B1", "Means, in context"],
            ["$9.15 < 14.5$, so train journey times were more consistent.", "B1", "Standard deviations, in context"]] },
        { v: "B", t: "From a frequency table", m: 4,
          q: "The numbers of goals, $x$, scored by a team in its last 50 matches are shown.\n\n| Goals $x$ | 0 | 1 | 2 | 3 | 4 | 5 |\n|---|---|---|---|---|---|---|\n| Frequency | 7 | 12 | 15 | 9 | 5 | 2 |\n\n(a) Show that the mean is 1.98 goals. (1) (b) Find the standard deviation. (2) (c) The team scores 2 goals in its next match. State, with a reason, whether the standard deviation increases or decreases. (1)",
          steps: [["(a) $\\sum fx = 0 + 12 + 30 + 27 + 20 + 10 = 99$ and $\\frac{99}{50} = 1.98$", "B1*", "The products or their sum must be seen"],
            ["(b) $\\sum fx^2 = 0 + 12 + 60 + 81 + 80 + 50 = 283$, so $\\sigma = \\sqrt{\\frac{283}{50} - 1.98^2}$", "M1", "$f \\times x^2$, not $(fx)^2$"],
            ["$= 1.32$ goals", "A1", "awrt 1.32 (or $s = 1.33$)"],
            ["(c) It decreases, because 2 is much closer to the mean than one standard deviation.", "B1", "Distance from the mean decides it"]] },
        { v: "C", t: "Combine two groups", m: 5,
          q: "A botanist measures the heights of 30 plants grown in soil P and 20 plants grown in soil Q. For soil P the mean is 14.2 cm and the standard deviation 3.1 cm. For soil Q the mean is 16.8 cm and the standard deviation 2.4 cm. Find the mean and the standard deviation of the heights of all 50 plants.",
          steps: [["$\\sum x = 30 \\times 14.2 + 20 \\times 16.8 = 426 + 336 = 762$", "M1", "Totals, not means, are added"],
            ["Mean $= \\frac{762}{50} = 15.24$ cm", "A1", "cao"],
            ["For each group $\\sum x^2 = n(\\sigma^2 + \\bar{x}^2)$: $30(3.1^2 + 14.2^2) = 6337.5$ and $20(2.4^2 + 16.8^2) = 5760$", "M1", "Rearranges the formula for at least one group"],
            ["$\\sigma = \\sqrt{\\frac{12\\,097.5}{50} - 15.24^2}$", "dM1", "Their total and their combined mean"],
            ["$= 3.11$ cm", "A1", "awrt 3.11"]],
          trap: "The mean of 3.1 and 2.4 is not the standard deviation of the whole group." },
        { v: "D", t: "What two new values do", m: 4,
          q: "The times, in seconds, of 24 swimmers have mean 18.5 and standard deviation 3.2. Two more swimmers take 17 seconds and 20 seconds. Without calculating the new values, state, with a reason, the effect on (a) the mean, (2) (b) the standard deviation. (2)",
          steps: [["(a) The new times have mean $\\frac{17 + 20}{2} = 18.5$", "M1", "Finds the mean of the new values"],
            ["so the mean of all the times does not change.", "A1", "The effect"],
            ["(b) Each new value is 1.5 from the mean, which is less than the standard deviation of 3.2", "M1", "Compares the distance with the standard deviation"],
            ["so the standard deviation decreases.", "A1", "It becomes 3.10"]] }
      ]
    }, {
      id: "m.coding",
      rules: ["If $y = \\frac{x - a}{b}$ then $x = a + by$. Rearrange before you decode anything.",
        "Mean, median, quartiles: use the whole of $x = a + by$.",
        "Standard deviation, IQR, range: multiply by $b$ only. Adding a constant moves every value equally and changes no spread.",
        "Variance is multiplied by $b^2$.",
        "$\\sum(x - a)$ and $\\sum(x - a)^2$ are the sums of a coded variable: call it $y$."],
      traps: [{ text: "Adding $a$ to the standard deviation." },
        { text: "Dividing where you should multiply. Rearrange to $x = \\ldots$ first." }],
      variations: [
        { v: "A", t: "Sums of $(x - a)$", m: 4,
          q: "The masses, $x$ grams, of 60 chocolate bars are summarised by $\\sum(x - 50) = -84$ and $\\sum(x - 50)^2 = 1518$. Find the mean and the standard deviation of the masses.",
          steps: [["Let $y = x - 50$: $\\bar{y} = \\frac{-84}{60} = -1.4$", "M1", "Mean of the coded values"],
            ["$\\bar{x} = 50 - 1.4 = 48.6$ grams", "A1", "Adds the 50 back"],
            ["$\\sigma_x = \\sigma_y = \\sqrt{\\frac{1518}{60} - (-1.4)^2}$", "M1", "Subtracting 50 does not change the spread"],
            ["$= 4.83$ grams", "A1", "awrt 4.83 (or $s = 4.87$)"]] },
        { v: "B", t: "A shift and a scale", m: 5,
          q: "The annual rents, £$x$, of 20 allotments are coded using $y = \\frac{x - 250}{4}$, giving $\\sum y = 64$ and $\\sum y^2 = 482.4$. Find the mean and the standard deviation of the rents.",
          steps: [["$\\bar{y} = \\frac{64}{20} = 3.2$ and $x = 250 + 4y$", "M1", "Rearranges the code"],
            ["$\\bar{x} = 250 + 4 \\times 3.2 = $ £262.80", "A1", "Accept 262.8"],
            ["$\\sigma_y = \\sqrt{\\frac{482.4}{20} - 3.2^2} = 3.7255\\ldots$", "M1", "Coded standard deviation"],
            ["$\\sigma_x = 4 \\times 3.7255\\ldots$", "M1", "Scales by 4 only"],
            ["$=$ £14.90", "A1", "awrt 14.90"]] },
        { v: "C", t: "A change of units", m: 4,
          q: "The Daily Mean Temperature in °C for the 31 days of one month at Hurn has mean 18.5 and standard deviation 2.6. A visitor wants the temperatures in °F, where $F = 1.8C + 32$. (a) Find the mean and the standard deviation in °F. (3) (b) Explain why the 32 does not affect the standard deviation. (1)",
          steps: [["(a) Mean $= 1.8 \\times 18.5 + 32 = 65.3$ °F", "B1", "The whole conversion"],
            ["Standard deviation $= 1.8 \\times 2.6$", "M1", "The multiplier only"],
            ["$= 4.68$ °F", "A1", "cao"],
            ["(b) Adding 32 moves every value by the same amount, so the distances between the values do not change.", "B1", "Spread is about distances"]] }
      ]
    }, {
      id: "m.interpolation", title: "Median, quartiles and percentiles", match: "interpolat|median|percentile|quartile",
      rules: ["Grouped data: position $\\frac{n}{2}$, $\\frac{n}{4}$, $\\frac{3n}{4}$ or $\\frac{p}{100}n$, then $L + \\frac{\\text{position} - \\text{cf before}}{\\text{class frequency}} \\times \\text{width}$.",
        "Write the interpolation line in full. It is worth the method mark even if the arithmetic slips.",
        "Raw data: if the position is not whole, round up; if it is whole, average that value and the next.",
        "Interpolation assumes that the values are evenly spread through the class.",
        "Use the median and IQR when there are outliers or skew."],
      traps: [{ text: "Using the class frequency as the width, or the width as the frequency." },
        { text: "Rounding the position up to a whole number, or averaging two values, for grouped data. That belongs to a list of raw values: here use $\\frac{n}{2}$ as it is." }],
      variations: [
        { v: "A", t: "Median and quartiles of a list", m: 4,
          q: "The numbers of emails that 16 people received one day are given in order.\n\n3, 5, 6, 8, 9, 11, 12, 14, 17, 18, 20, 21, 24, 26, 31, 40\n\n(a) Find the median. (1) (b) Find the interquartile range. (3)",
          steps: [["(a) $\\frac{16}{2} = 8$ is whole, so average the 8th and 9th: $\\frac{14 + 17}{2} = 15.5$", "B1", "cao"],
            ["(b) $\\frac{16}{4} = 4$: $Q_1 = \\frac{8 + 9}{2} = 8.5$", "B1", "4th and 5th values"],
            ["$\\frac{3 \\times 16}{4} = 12$: $Q_3 = \\frac{21 + 24}{2} = 22.5$", "B1", "12th and 13th values"],
            ["IQR $= 22.5 - 8.5 = 14$ emails", "B1ft", "Follow through their quartiles"]] },
        { v: "B", t: "Quartiles of grouped data", m: 4,
          q: "The times, $t$ minutes, that 80 customers spent on a website are summarised below.\n\n| Time | $0 \\le t < 5$ | $5 \\le t < 10$ | $10 \\le t < 20$ | $20 \\le t < 30$ | $30 \\le t < 50$ |\n|---|---|---|---|---|---|\n| Frequency | 9 | 21 | 34 | 12 | 4 |\n\nUse linear interpolation to estimate the interquartile range of the times.",
          steps: [["$Q_1$ is at 20: $5 + \\frac{20 - 9}{21} \\times 5$", "M1", "Or the same for $Q_3$"],
            ["$= 7.62$ minutes", "A1", "awrt 7.6"],
            ["$Q_3$ is at 60: $10 + \\frac{60 - 30}{34} \\times 10 = 18.82$ minutes", "A1", "awrt 18.8"],
            ["IQR $= 18.82 - 7.62 = 11.2$ minutes", "A1", "awrt 11.2"]],
          methods: [{ name: "The formula", rec: true, when: "Always: it shows the marker each number.", lines: [["$5 + \\frac{11}{21} \\times 5$ and $10 + \\frac{30}{34} \\times 10$", "M1 A1 A1"], ["$18.82 - 7.62 = 11.2$", "A1"]] },
            { name: "Similar triangles on the cf line", when: "Good if you forget the formula: draw the class as a straight line.", lines: [["$\\frac{Q_1 - 5}{10 - 5} = \\frac{20 - 9}{30 - 9}$", "M1"], ["$Q_1 = 7.62$, then $Q_3 = 18.82$ in the same way", "A1 A1"], ["$11.2$", "A1"]], slip: "Mixing boundaries and cumulative frequencies in one ratio." }] },
        { v: "C", t: "An interpercentile range, and which spread to quote", m: 5,
          q: "For the 80 website times in the table below, the longest time was 49 minutes.\n\n| Time | $0 \\le t < 5$ | $5 \\le t < 10$ | $10 \\le t < 20$ | $20 \\le t < 30$ | $30 \\le t < 50$ |\n|---|---|---|---|---|---|\n| Frequency | 9 | 21 | 34 | 12 | 4 |\n\n(a) Estimate the 10% to 90% interpercentile range. (3) (b) Give one advantage of this measure over the range. (1) (c) State an assumption you have made. (1)",
          steps: [["(a) $P_{10}$ is at 8: $0 + \\frac{8}{9} \\times 5 = 4.44$", "M1", "Either percentile by interpolation"],
            ["$P_{90}$ is at 72: $20 + \\frac{72 - 64}{12} \\times 10 = 26.67$", "A1", "Both correct"],
            ["$26.67 - 4.44 = 22.2$ minutes", "A1", "awrt 22.2"],
            ["(b) It is not affected by the extreme values, such as 49.", "B1", "It ignores the lowest and highest 10%"],
            ["(c) The times are evenly spread within each class.", "B1", "The interpolation assumption"]] }
      ]
    }],
    practice: [
      [1, 3, "The heights, $x$ cm, of 25 tomato plants are summarised by $\\sum x = 1530$ and $\\sum x^2 = 96\\,850$. Find the mean and the standard deviation of the heights.", ["B1: $\\bar{x} = 61.2$ cm", "M1: $\\sqrt{\\frac{96\\,850}{25} - 61.2^2}$", "A1: 11.3 cm (awrt 11.3; or $s$ = awrt 11.6)"], { arch: "m.mean-sd" }],
      [1, 2, "Values of $x$ have mean 72 and standard deviation 6. Each value is coded by $y = \\frac{x - 60}{3}$. Find the mean and the standard deviation of $y$.", ["B1: $\\bar{y} = \\frac{72 - 60}{3} = 4$", "B1: $\\sigma_y = \\frac{6}{3} = 2$"], { arch: "m.coding" }],
      [2, 6, "The masses, $m$ kg, of the suitcases on a flight are summarised below.\n\n| Mass | $0 \\le m < 2$ | $2 \\le m < 4$ | $4 \\le m < 6$ | $6 \\le m < 10$ | $10 \\le m < 20$ |\n|---|---|---|---|---|---|\n| Frequency | 14 | 22 | 18 | 10 | 6 |", [], { parts: [
        [4, "Estimate the mean and the standard deviation of the masses.", ["M1: midpoints 1, 3, 5, 8, 15 used in $\\sum fm = 340$", "A1: mean $= \\frac{340}{70} = 4.86$ kg", "M1: $\\sqrt{\\frac{2652}{70} - \\left(\\frac{340}{70}\\right)^2}$", "A1: 3.78 kg (awrt; or $s = 3.81$)"]],
        [2, "Use linear interpolation to estimate the median mass.", ["M1: $2 + \\frac{35 - 14}{22} \\times 2$", "A1: 3.91 kg (awrt)"]]
      ], arch: "m.mean-sd" }],
      [2, 5, "The scores, $s$, of 80 players in a quiz are summarised below.\n\n| Score | $30 \\le s < 40$ | $40 \\le s < 45$ | $45 \\le s < 50$ | $50 \\le s < 55$ | $55 \\le s < 70$ |\n|---|---|---|---|---|---|\n| Frequency | 10 | 18 | 27 | 20 | 5 |", [], { parts: [
        [2, "Use linear interpolation to estimate the median score.", ["M1: $45 + \\frac{40 - 28}{27} \\times 5$", "A1: 47.2 (awrt)"]],
        [3, "The lowest 10% of players are asked to play again. Estimate the highest score that means a player must play again.", ["M1: the 10th percentile, at position 8", "M1: $30 + \\frac{8}{10} \\times 10$", "A1: 38"]]
      ], arch: "m.interpolation" }],
      [2, 5, "Daily Mean Pressure, $p$ hPa, is recorded for 80 days and coded with $y = \\frac{p - 1015}{5}$. The coded values give $\\sum y = -120$ and $\\sum y^2 = 860$.", [], { parts: [
        [2, "Find the mean pressure.", ["M1: $\\bar{y} = -1.5$ and $p = 1015 + 5y$", "A1: 1007.5 hPa"]],
        [3, "Find the standard deviation of the pressure.", ["M1: $\\sigma_y = \\sqrt{\\frac{860}{80} - (-1.5)^2}$ ($= 2.915\\ldots$)", "M1: multiplies by 5", "A1: 14.6 hPa (awrt)"]]
      ], arch: "m.coding" }],
      [3, 6, "The ages of 12 children at a party have mean 21 months and standard deviation 3.5 months. It is found that one age was recorded as 18 months when it should have been 28 months.", [], { parts: [
        [2, "Find the correct mean.", ["M1: $12 \\times 21 - 18 + 28$ ($= 262$)", "A1: 21.8 months (awrt)"]],
        [4, "Find the correct standard deviation.", ["M1: $\\sum x^2 = 12(3.5^2 + 21^2)$", "A1: 5439", "M1: $5439 - 18^2 + 28^2 = 5899$, and $\\sqrt{\\frac{5899}{12} - \\left(\\frac{262}{12}\\right)^2}$", "A1: 3.86 months (awrt)"]]
      ], arch: "m.mean-sd" }],
      [3, 6, "The table shows the numbers of parcels delivered to the houses in a road one week.\n\n| Parcels | 0 | 1 | 2 | 3 | 4 |\n|---|---|---|---|---|---|\n| Number of houses | 6 | 11 | $k$ | 8 | 3 |\n\nThe mean number of parcels is 1.8.", [], { parts: [
        [3, "Find the value of $k$.", ["M1: $\\frac{47 + 2k}{28 + k} = 1.8$", "M1: $47 + 2k = 50.4 + 1.8k$", "A1: $k = 17$"]],
        [3, "Find the standard deviation of the number of parcels.", ["B1: $\\sum fx^2 = 11 + 68 + 72 + 48 = 199$", "M1: $\\sqrt{\\frac{199}{45} - 1.8^2}$", "A1: 1.09 (awrt)"]]
      ], arch: "m.mean-sd" }],
      [3, 7, "The waiting times at a clinic have $Q_1 = 11$ minutes, median 14 minutes, $Q_3 = 31$ minutes, mean 23.4 minutes and standard deviation 19.7 minutes.", [], { parts: [
        [2, "State, with a reason, whether the median and interquartile range or the mean and standard deviation give the better summary of these times.", ["B1: the data are skewed ($14 - 11 = 3$ is much less than $31 - 14 = 17$, or the mean is much greater than the median)", "B1: so the median and interquartile range, as they are not affected by the very long waits"]],
        [2, "The clinic installs a check-in desk that adds 2 minutes to every waiting time. Write down the new median and the new standard deviation.", ["B1: median 16 minutes", "B1: standard deviation 19.7 minutes (no change)"]],
        [3, "Instead, a new system cuts every waiting time by 20%. Find the new mean and the new interquartile range.", ["M1: multiplies by 0.8", "A1: mean 18.7 minutes (awrt)", "A1: interquartile range $0.8 \\times 20 = 16$ minutes"]]
      ], arch: "m.coding" }]
    ]
  };

  /* ================= S2.4 Outliers and cleaning data ================= */
  L["S2.4"] = {
    archetypes: [{
      id: "m.outliers", title: "Outliers: apply the rule you are given", match: "outlier",
      rules: ["The question gives the rule. Work out the limit as a number, compare, then conclude.",
        "\"Outliers\" with no direction means both limits.",
        "An outlier is removed only if it is an error or belongs to a different population. A real extreme value is kept.",
        "Taking out a high outlier lowers the mean and the standard deviation; the median hardly moves."],
      traps: [{ text: "Working out the limit and not comparing. The comparison is the accuracy mark." },
        { text: "Using $Q_2 \\pm 1.5 \\times$ IQR. The limits start from the quartiles." }],
      variations: [
        { v: "A", t: "The quartile rule, both ends", m: 4,
          q: "The numbers of press-ups done by a class have $Q_1 = 31$ and $Q_3 = 47$. The four lowest values are 4, 9, 12, 15 and the four highest are 63, 66, 70, 74. An outlier is a value more than $1.5 \\times$ IQR below $Q_1$ or above $Q_3$. Find all the outliers, and state where the whiskers of a box plot should end.",
          steps: [["IQR $= 47 - 31 = 16$, so $1.5 \\times 16 = 24$", "M1", "The step from each quartile"],
            ["Limits: $31 - 24 = 7$ and $47 + 24 = 71$", "A1", "Both"],
            ["$4 < 7$ and $74 > 71$, so 4 and 74 are the outliers.", "A1", "Compared with the limits"],
            ["The whiskers end at 9 and 70.", "B1", "The last values that are not outliers"]] },
        { v: "B", t: "A standard deviation rule", m: 3,
          q: "The masses of 50 eggs, in grams, have mean 61.4 and standard deviation 4.3. An outlier is a value more than 2 standard deviations from the mean. Determine whether each of the masses 52.9 grams and 69.8 grams is an outlier.",
          steps: [["$61.4 - 2 \\times 4.3 = 52.8$ and $61.4 + 2 \\times 4.3 = 70.0$", "M1", "Either limit"],
            ["$52.8 < 52.9$, so 52.9 grams is not an outlier.", "A1", "Close, so the comparison matters"],
            ["$69.8 < 70.0$, so 69.8 grams is not an outlier.", "A1", "Both limits must be right"]] },
        { v: "C", t: "Remove it or keep it?", m: 5,
          q: "The weekly numbers of visitors, in hundreds, to a small museum in ten weeks were\n\n8, 9, 11, 12, 12, 13, 14, 15, 17, 33\n\nThe value 33 is an outlier. (a) Calculate the mean and the standard deviation of the ten values. (3) (b) In the week with 33 the museum held a free festival. Explain whether 33 should be removed. (1) (c) State the effect that removing 33 would have on the mean and on the standard deviation. (1)",
          steps: [["(a) $\\bar{x} = \\frac{144}{10} = 14.4$", "B1", "cao"],
            ["$\\sigma = \\sqrt{\\frac{2522}{10} - 14.4^2}$", "M1", "Full expression"],
            ["$= 6.70$ (hundred visitors)", "A1", "awrt 6.70 (or $s = 7.06$)"],
            ["(b) It is a true value with a known cause, not an error, so it should be kept (or left out only if a normal week is being described, and this must be stated).", "B1", "A decision with a reason from the context"],
            ["(c) Both decrease.", "B1", "They become 12.3 and 2.67"]] }
      ]
    }, {
      id: "m.clean-data", title: "Clean the data: missing, impossible and wrong values", match: "clean",
      rules: ["Name the problem, then the action: tr → a number such as 0; n/a → leave out and reduce $n$; impossible → remove or correct.",
        "Use the context to spot an impossible value: a bearing above 360, cloud cover above 8 oktas, a negative rainfall.",
        "To correct a mean: subtract the wrong value from the total, add the right one, divide again.",
        "For grouped data, a correction matters only if the value changes class."],
      traps: [{ text: "Writing \"remove the anomalies\" without saying which values and why." },
        { text: "Changing the total but still dividing by the old $n$ after a value has been removed." }],
      variations: [
        { v: "A", t: "Spot what is wrong", m: 4,
          q: "A student copies four rows of data for Leeming in 1987 from the large data set.\n\n| Day | Rainfall (mm) | Cloud cover (oktas) | Wind direction (°) |\n|---|---|---|---|\n| 1 | 3.2 | 6 | 250 |\n| 2 | tr | 9 | 210 |\n| 3 | 0 | 2 | 430 |\n| 4 | 1.1 | 7 | n/a |\n\nIdentify the four entries that need attention, and state what should be done with each.",
          steps: [["tr on day 2: a trace of rain. Replace it with a number from 0 to 0.05, such as 0.", "B1", "Not removed as an error"],
            ["9 oktas on day 2: impossible, as the greatest value is 8. Check the original and correct it, or remove it.", "B1", "Cloud cover is in eighths of the sky"],
            ["430° on day 3: impossible, as a bearing is from 0 to 360. Check and correct it, or remove it.", "B1", "Uses the range of the variable"],
            ["n/a on day 4: no reading is available. Leave it out of any calculation on wind direction.", "B1", "Missing, so $n$ is one less"]] },
        { v: "B", t: "Correct a mean and a standard deviation", m: 5,
          q: "The masses, $x$ kg, of 30 parcels gave $\\sum x = 1950$ and $\\sum x^2 = 129\\,870$. One mass of 69 kg had been typed as 96 kg. (a) Find the correct mean. (2) (b) Find the correct standard deviation. (3)",
          steps: [["(a) $\\sum x = 1950 - 96 + 69 = 1923$", "M1", "Out with the wrong, in with the right"],
            ["$\\bar{x} = \\frac{1923}{30} = 64.1$ kg", "A1", "Still 30 parcels"],
            ["(b) $\\sum x^2 = 129\\,870 - 96^2 + 69^2 = 125\\,415$", "M1", "Squares of the two values"],
            ["$\\sigma = \\sqrt{\\frac{125\\,415}{30} - 64.1^2}$", "dM1", "Their corrected totals"],
            ["$= 8.47$ kg", "A1", "awrt 8.47 (or $s = 8.61$)"]] },
        { v: "C", t: "Does a correction change a grouped estimate?", m: 4,
          q: "The lengths, $y$ cm, of 90 worms are grouped as $4 \\le y < 6$, $6 \\le y < 8$, $8 \\le y < 12$ and $12 \\le y < 20$. Estimates of the mean and the standard deviation are found from the grouped frequencies. It is then discovered that two lengths were recorded wrongly: 6.4 should have been 7.9, and 7.2 should have been 12.7. State, with reasons, the effect of each correction on the estimate of the mean.",
          steps: [["6.4 and 7.9 are both in the class $6 \\le y < 8$", "M1", "Looks at the class, not the value"],
            ["so the frequencies do not change, and the estimate is unchanged.", "A1", "The midpoint used is still 7"],
            ["7.2 is in $6 \\le y < 8$ but 12.7 is in $12 \\le y < 20$", "M1", "A move to a higher class"],
            ["so a midpoint of 7 is replaced by 16, and the estimate of the mean increases.", "A1", "By $\\frac{9}{90} = 0.1$ cm"]] }
      ]
    }, {
      id: "m.choose-diagram", title: "Choose or criticise a diagram", match: "suitable diagram|presentation|critique",
      rules: ["Decide the type of data first: qualitative, discrete or continuous.",
        "Continuous with unequal classes: a histogram. Two groups to compare: box plots on one scale. Two variables on the same items: a scatter diagram.",
        "A criticism names the feature, then says how it misleads.",
        "Check the axes: do they start at zero, and are the classes equal?"],
      traps: [{ text: "Suggesting a histogram for categories such as wind direction." },
        { text: "Saying a diagram is \"unclear\". Say what cannot be read from it, or what it exaggerates." }],
      variations: [
        { v: "A", t: "Match a diagram to the data", m: 3,
          q: "Suggest a suitable diagram, with a reason, for each of these from the large data set. (i) The Daily Mean Windspeed at Camborne in Beaufort descriptions (light, moderate, fresh). (ii) A comparison of the Daily Maximum Relative Humidity at Heathrow and at Leuchars. (iii) The relationship between Daily Total Sunshine and Daily Maximum Relative Humidity at Hurn.",
          steps: [["(i) A bar chart, because the descriptions are categories.", "B1", "Or a pie chart"],
            ["(ii) Two box plots on the same scale, because the medians and the spreads can be compared directly.", "B1", "Two frequency polygons also score"],
            ["(iii) A scatter diagram, because there are two variables recorded on the same days.", "B1", "Bivariate data"]] },
        { v: "B", t: "What is misleading?", m: 4,
          q: "A company's bar chart shows its sales, in £ thousand, for four years: 204, 207, 211 and 215. The vertical axis starts at 200. The heading reads \"Sales have rocketed\". A second chart shows the ages of its customers in bars for 18–20, 21–30, 31–60 and over 60, with the number of customers as the height of each bar. Explain one way in which each chart is misleading, and how it should be put right.",
          steps: [["First chart: the axis does not start at 0, so a small rise of about 5% looks as if sales have nearly quadrupled.", "B1", "Feature and effect"],
            ["Start the axis at 0.", "B1", "The correction"],
            ["Second chart: the classes have different widths, so the widest group, 31–60, looks more important than it is.", "B1", "Heights are frequencies here"],
            ["Draw a histogram, with frequency density on the vertical axis (and a stated upper limit for the last class).", "B1", "Area for frequency"]] },
        { v: "C", t: "What a box plot hides", m: 3,
          q: "The lengths of the eruptions of a geyser are mostly close to 2 minutes or close to 4.5 minutes, with few in between. Rosa uses a box plot for 200 of the lengths. (a) Explain what is lost by using a box plot for these data. (2) (b) Suggest a better diagram. (1)",
          steps: [["(a) A box plot shows only the quartiles, the median and the extremes,", "B1", "What it does show"],
            ["so it does not show that there are two separate groups of lengths, and the median may lie where there are very few eruptions.", "B1", "The feature that is hidden"],
            ["(b) A histogram.", "B1", "Or a frequency polygon: both show two peaks"]] }
      ]
    }],
    practice: [
      [1, 3, "The daily numbers of customers at a stall have $Q_1 = 42$ and $Q_3 = 58$. An outlier is a value greater than $Q_3 + 1.5(Q_3 - Q_1)$. Show that 85 is an outlier, and state the largest whole number that is not an outlier.", ["M1: $58 + 1.5 \\times 16 = 82$", "A1: $85 > 82$, so 85 is an outlier", "B1: 82"], { arch: "m.outliers" }],
      [1, 2, "A student finds the mean Daily Total Rainfall for a month at Leuchars. She replaces every tr and every n/a by 0. State which of these two replacements is wrong, and explain why.", ["B1: replacing n/a", "B1: it means that there is no reading, not that there was no rain, so the day should be left out"], { arch: "m.clean-data" }],
      [2, 4, "A set of 60 reaction times has mean 0.38 seconds and standard deviation 0.07 seconds. An outlier is a value more than 3 standard deviations from the mean.", [], { parts: [
        [2, "Determine whether a time of 0.61 seconds is an outlier.", ["M1: $0.38 + 3 \\times 0.07 = 0.59$", "A1: $0.61 > 0.59$, so it is an outlier"]],
        [2, "The experimenter finds that this person was talking to a friend during the test. Explain what should be done with the value, and the effect on the standard deviation.", ["B1: remove it (or repeat the test), as it is not a fair measurement", "B1: the standard deviation will decrease"]]
      ], arch: "m.outliers" }],
      [2, 5, "The noon temperatures, in °C, on 12 days were typed as\n\n16.2, 17.8, 15.9, 187, 18.1, n/a, 16.6, 17.3, n/a, 15.5, 18.4, 16.0", [], { parts: [
        [2, "State how each unusual entry should be dealt with.", ["B1: 187 is impossible: a decimal point is missing, so use 18.7 (or remove it)", "B1: the two n/a entries are missing values and should be left out"]],
        [3, "Using 18.7 in place of 187, find the mean and the standard deviation of the temperatures.", ["B1: mean $= \\frac{170.5}{10} = 17.05$ °C", "M1: $\\sqrt{\\frac{2919.05}{10} - 17.05^2}$", "A1: 1.10 °C (awrt; or $s = 1.16$)"]]
      ], arch: "m.clean-data" }],
      [2, 3, "A council has one histogram of the ages of the people who use its gym and another for its swimming pool, on separate pages with different scales. It wants to decide which has the older users. Suggest a better way to present the data, with two reasons.", ["B1: two box plots on the same scale (or two frequency polygons on the same axes)", "B1: the medians can be compared directly to see which group is older", "B1: the spreads can also be compared / the same scale avoids a misleading impression"], { arch: "m.choose-diagram" }],
      [2, 3, "Two weights in a grouped frequency table with classes $50 \\le w < 55$, $55 \\le w < 60$ and $60 \\le w < 70$ were wrong. The value 57 should have been 59, and the value 62 should have been 54. State, with a reason, whether the estimate of the mean from these grouped data increases, decreases or does not change.", ["B1: 57 and 59 are in the same class, so this correction has no effect", "M1: 62 moves from the class $60 \\le w < 70$ to the class $50 \\le w < 55$, a lower midpoint", "A1: so the estimate of the mean decreases"], { arch: "m.clean-data" }],
      [3, 8, "For the masses, $m$ kg, of 70 suitcases, linear interpolation gives $Q_1 = 2.32$, median 3.91 and $Q_3 = 5.83$. The largest five masses are 10.6, 11.0, 11.4, 13.5 and 18.9. An outlier is a value more than $1.5 \\times$ IQR above $Q_3$ or below $Q_1$.", [], { parts: [
        [3, "Find how many of the masses are outliers.", ["M1: $5.83 + 1.5 \\times (5.83 - 2.32)$", "A1: 11.1 (awrt)", "A1: three: 11.4, 13.5 and 18.9"]],
        [1, "Explain why there are no outliers at the lower end.", ["B1: $2.32 - 1.5 \\times 3.51 = -2.9$, and a mass cannot be negative"]],
        [2, "The airline's limit is 23 kg. A clerk says that the outliers should be removed before the mean is found. Comment on this.", ["B1: all three are possible masses, below the limit, so they are not errors", "B1: they should be kept, or the mean would underestimate the load"]],
        [2, "State, with a reason, whether a box plot or a histogram shows more clearly how many suitcases are heavier than 10 kg.", ["B1: a histogram", "B1: the frequency is the area of the bars above 10, whereas a box plot shows only quarters of the data and single outliers"]]
      ], arch: "m.outliers" }],
      [3, 7, "Nine values of a variable $x$ have $\\sum x = 162$ and $\\sum x^2 = 3024$. An outlier is a value more than 2 standard deviations from the mean.", [], { parts: [
        [3, "Find the mean and the standard deviation of the nine values.", ["B1: mean 18", "M1: $\\sqrt{\\frac{3024}{9} - 18^2}$", "A1: $\\sqrt{12} = 3.46$ (awrt)"]],
        [2, "Find the range of values that are not outliers.", ["M1: $18 \\pm 2\\sqrt{12}$", "A1: 11.1 to 24.9 (awrt)"]],
        [2, "A tenth value of 18 is added. Without further calculation, explain why a value of 24.8, which was not an outlier, might now be one.", ["B1: the mean does not change but the standard deviation decreases", "B1: so the upper limit falls, and could be below 24.8"]]
      ], arch: "m.outliers" }]
    ]
  };

  /* ================= S3.1 Mutually exclusive and independent events ================= */
  L["S3.1"] = {
    archetypes: [{
      id: "m.venn",
      rules: ["Every region gets one probability, and all the regions, with the outside, add up to 1.",
        "Fill from the middle outwards. \"$P(A)$\" is the whole circle, not the part marked \"$A$ only\".",
        "Turn each fact into an equation: a total, an empty overlap (0) or a product for independence.",
        "Say which probability you are finding, for example \"$P(B) = \\ldots$\", before you use it.",
        "Check each value of an unknown: no region may be negative and the total may not be more than 1."],
      traps: [{ text: "Putting $P(A)$ in the region for $A$ only." },
        { text: "Forgetting the region outside all the circles when the probabilities are added to 1." },
        { text: "Keeping both roots of a quadratic. One usually makes a region negative or the total more than 1." }],
      variations: [
        { v: "A", t: "Two events and \"neither\"", m: 4,
          q: "At a holiday centre, 48% of the visitors go sailing ($S$), 35% go climbing ($C$) and 30% do neither. A visitor is chosen at random. (a) Find $P(S \\cap C)$. (2) (b) Draw a Venn diagram to show the probabilities. (2)",
          steps: [["(a) $P(S \\cup C) = 1 - 0.3 = 0.7$, so $0.7 = 0.48 + 0.35 - P(S \\cap C)$", "M1", "The addition rule with the union found from \"neither\""],
            ["$P(S \\cap C) = 0.13$", "A1", "cao"],
            ["(b) $S$ only: $0.48 - 0.13 = 0.35$. $C$ only: $0.35 - 0.13 = 0.22$", "M1", "Subtracts the overlap from each circle"],
            ["Two overlapping circles in a box with 0.35, 0.13, 0.22 inside and 0.3 outside.", "A1", "All four, adding to 1", venn([[140, 105, 70, "S", -52, -58], [235, 105, 70, "C", 52, -58]], [[110, 105, "0.35"], [187, 105, "0.13"], [265, 105, "0.22"], [345, 185, "0.3"]])]] },
        { v: "B", t: "Unknown regions with independence", m: 6,
          q: "The Venn diagram shows the probabilities of the events $A$, $B$ and $C$, where $p$ and $q$ are constants. The events $A$ and $B$ are independent. Find the value of $p$ and the value of $q$.",
          fig: venn([[120, 105, 65, "A", -48, -54], [220, 105, 65, "B", 0, -78], [320, 105, 65, "C", 48, -54]], [[95, 105, "0.15"], [170, 105, "p"], [220, 105, "0.18"], [270, 105, "0.12"], [345, 105, "q"], [425, 190, "0.2"]], { w: 460 }),
          steps: [["$P(A) = 0.15 + p$ and $P(B) = p + 0.18 + 0.12 = p + 0.3$", "M1", "Whole circles, in terms of $p$"],
            ["Independent: $(0.15 + p)(0.3 + p) = p$", "M1", "$P(A)P(B) = P(A \\cap B)$"],
            ["$p^2 - 0.55p + 0.045 = 0$", "A1", "A correct quadratic"],
            ["$p = 0.1$ or $p = 0.45$", "A1", "Both roots, by any method"],
            ["$p = 0.45$ makes the total more than 1 ($0.15 + 0.45 + 0.18 + 0.12 + 0.2 = 1.1$), so $p = 0.1$", "B1", "The root rejected with a reason"],
            ["$q = 1 - (0.15 + 0.1 + 0.18 + 0.12 + 0.2) = 0.25$", "A1", "Total is 1"]] },
        { v: "C", t: "Three circles from counts", m: 6,
          q: "Of the 120 members of a sports centre, 60 swim, 55 play tennis and 42 use the weights room. 23 swim and play tennis, 19 play tennis and use the weights room, 15 swim and use the weights room, and 8 do all three. (a) Draw a Venn diagram to represent this information. (4) (b) Find the probability that a member chosen at random does exactly one of the three activities. (2)",
          steps: [["(a) 8 in the centre; then $23 - 8 = 15$, $19 - 8 = 11$ and $15 - 8 = 7$ for exactly two.", "M1", "Middle first: \"swim and play tennis\" includes the 8"],
            ["Swim only $60 - 15 - 7 - 8 = 30$; tennis only $55 - 15 - 11 - 8 = 21$; weights only $42 - 11 - 7 - 8 = 16$", "M1", "Circle total minus its other three regions"],
            ["All seven regions correct.", "A1", "30, 21, 16, 15, 11, 7, 8"],
            ["Outside: $120 - 108 = 12$", "B1", "Members who do none", venn([[150, 90, 65, "Swim", -40, -72], [240, 90, 65, "Tennis", 40, -72], [195, 165, 65, "Weights", 88, 44]], [[125, 75, "30"], [265, 75, "21"], [195, 195, "16"], [195, 68, "15"], [237, 135, "11"], [152, 135, "7"], [195, 112, "8"], [350, 235, "12"]], { h: 256 })],
            ["(b) $\\frac{30 + 21 + 16}{120}$", "M1", "The three \"only\" regions"],
            ["$= \\frac{67}{120}$", "A1", "Or awrt 0.558"]] },
        { v: "D", t: "Read set notation", m: 4,
          q: "The Venn diagram shows the probabilities of the events $A$, $B$ and $C$. (a) Write down two of these events that are mutually exclusive. (1) Find (b) $P(A \\cup B')$, (1) (c) $P(A' \\cap C')$, (1) (d) $P((A \\cup C) \\cap B)$. (1)",
          fig: venn([[120, 105, 65, "A", -48, -54], [220, 105, 65, "B", 0, -78], [320, 105, 65, "C", 48, -54]], [[95, 105, "0.2"], [170, 105, "0.15"], [220, 105, "0.1"], [270, 105, "0.05"], [345, 105, "0.3"], [425, 190, "0.2"]], { w: 460 }),
          steps: [["(a) $A$ and $C$: their circles do not overlap.", "B1", "Events, not probabilities"],
            ["(b) Everything except the parts of $B$ outside $A$: $1 - (0.1 + 0.05) = 0.85$", "B1", "$\\cup$ means \"or\""],
            ["(c) Neither $A$ nor $C$: $0.1 + 0.2 = 0.3$", "B1", "$B$ only, and the outside"],
            ["(d) The parts of $B$ that are in $A$ or in $C$: $0.15 + 0.05 = 0.2$", "B1", "The bracket first"]] }
      ]
    }, {
      id: "m.independence", title: "Mutually exclusive or independent: test it and use it", match: "mutually exclusive|independen",
      rules: ["Mutually exclusive: $P(A \\cap B) = 0$, so $P(A \\cup B) = P(A) + P(B)$.",
        "Independent: $P(A \\cap B) = P(A) \\times P(B)$. To test it, work out both sides as numbers, compare them, and write the conclusion.",
        "$P(A \\mid B) = P(A)$ is an equally good test.",
        "Two events with non-zero probabilities cannot be both.",
        "If $A$ and $B$ are independent, so are $A'$ and $B$, and $A'$ and $B'$."],
      traps: [{ text: "Using $P(A \\cap B) = P(A)P(B)$ when independence has not been given: that is what the test has to decide." },
        { text: "Two equal numbers with no sentence. \"So $A$ and $B$ are independent\" is part of the mark." }],
      variations: [
        { v: "A", t: "Determine whether two events are independent", m: 4,
          q: "In a survey, 60% of households recycle glass ($G$), 35% make compost ($K$) and 76% do at least one of these. (a) Determine whether the events $G$ and $K$ are independent. (3) (b) Explain what your answer means for these households. (1)",
          steps: [["(a) $P(G \\cap K) = 0.6 + 0.35 - 0.76 = 0.19$", "M1", "The addition rule"],
            ["$P(G) \\times P(K) = 0.6 \\times 0.35 = 0.21$", "M1", "The product, as a number"],
            ["$0.19 \\ne 0.21$, so $G$ and $K$ are not independent.", "A1", "Compared, with the conclusion"],
            ["(b) Households that recycle glass are slightly less likely than others to make compost: $\\frac{0.19}{0.6} = 0.317 < 0.35$", "B1", "Knowing one changes the probability of the other"]] },
        { v: "B", t: "Use independence to find a probability", m: 5,
          q: "The events $A$ and $B$ are independent, $P(B) = P(A) + 0.2$ and $P(A \\cup B) = 0.65$. Find $P(A)$, showing your working clearly.",
          steps: [["Let $P(A) = x$, so $P(B) = x + 0.2$ and $P(A \\cap B) = x(x + 0.2)$", "M1", "Independence turned into algebra"],
            ["$x + (x + 0.2) - x(x + 0.2) = 0.65$", "M1", "The addition rule"],
            ["$x^2 - 1.8x + 0.45 = 0$", "A1", "Any correct three-term form"],
            ["$x = 0.3$ or $x = 1.5$", "M1", "Solves their quadratic"],
            ["A probability cannot be more than 1, so $P(A) = 0.3$", "A1", "The other root must be rejected"]],
          methods: [{ name: "The addition rule", rec: true, when: "The usual route.", lines: [["$x + (x + 0.2) - x(x + 0.2) = 0.65$", "M1 M1"], ["$x^2 - 1.8x + 0.45 = 0$, so $x = 0.3$ (reject 1.5)", "A1 M1 A1"]] },
            { name: "Neither happens", when: "Shorter: if $A$ and $B$ are independent, so are $A'$ and $B'$.", lines: [["$(1 - x)(0.8 - x) = 0.35$", "M1 M1"], ["$x^2 - 1.8x + 0.45 = 0$, so $x = 0.3$ (reject 1.5)", "A1 M1 A1"]], slip: "$1 - (x + 0.2)$ is $0.8 - x$, not $1.2 - x$." }] },
        { v: "C", t: "Exclusive and independent together", m: 5,
          q: "For the events $A$, $B$ and $C$, $P(A) = 0.3$, $P(B) = 0.45$ and $P(C) = 0.4$. $A$ and $B$ are mutually exclusive, $A$ and $C$ are independent, and $P(B \\cap C) = 0.1$. (a) Write down $P(A \\cup B)$. (1) (b) Find $P(A \\cap C)$. (1) (c) Find the probability that none of the three events happens. (2) (d) Explain why $A$ and $B$ are not independent. (1)",
          steps: [["(a) $0.3 + 0.45 = 0.75$", "B1", "Exclusive: just add"],
            ["(b) $0.3 \\times 0.4 = 0.12$", "B1", "Independent: multiply"],
            ["(c) $C$ only: $0.4 - 0.12 - 0.1 = 0.18$", "M1", "No region is in all three, since $A$ and $B$ do not overlap"],
            ["$1 - (0.75 + 0.18) = 0.07$", "A1", "cao"],
            ["(d) $P(A \\cap B) = 0$ but $P(A) \\times P(B) = 0.135 \\ne 0$", "B1", "Numbers, not just the words"]] },
        { v: "D", t: "Area under a curve as probability", m: 4,
          q: "The curve shows the distribution of a continuous random variable $X$. It is symmetrical about $x = 40$. The area under the curve to the left of $x = 30$ is 0.2. Two independent observations of $X$ are made. Find (a) $P(30 < X < 50)$, (1) (b) the probability that both observations are greater than 50, (1) (c) the probability that one is less than 30 and the other is greater than 50. (2)",
          fig: normal(40, 11.88, [[0, 30]], [[40, "40"]], { xt: [30, 40, 50], cap: "The shaded area is 0.2." }),
          steps: [["(a) By symmetry the area to the right of 50 is also 0.2, so $1 - 0.2 - 0.2 = 0.6$", "B1", "The whole area is 1"],
            ["(b) $0.2 \\times 0.2 = 0.04$", "B1", "Independent observations: multiply"],
            ["(c) $2 \\times 0.2 \\times 0.2$", "M1", "Either order"],
            ["$= 0.08$", "A1", "cao"]] }
      ]
    }],
    practice: [
      [1, 3, "The events $X$ and $Y$ are independent, $P(X) = 0.4$ and $P(Y) = 0.35$.", [], { parts: [
        [1, "Find $P(X \\cap Y)$.", ["B1: 0.14"]],
        [2, "Find the probability that at least one of $X$ and $Y$ happens.", ["M1: $0.4 + 0.35 - 0.14$ (or $1 - 0.6 \\times 0.65$)", "A1: 0.61"]]
      ], arch: "m.independence" }],
      [1, 2, "The events $E$ and $F$ are mutually exclusive, with $P(E) = 0.2$ and $P(F) = 0.7$. Find $P(E \\cup F)$ and the probability that neither event happens.", ["B1: $P(E \\cup F) = 0.9$", "B1: $1 - 0.9 = 0.1$"], { arch: "m.independence" }],
      [2, 7, "Of 90 customers in a café, 48 buy tea, 35 buy cake and 30 buy a sandwich. 18 buy tea and cake, 11 buy cake and a sandwich, 14 buy tea and a sandwich, and 5 buy all three.", [], { parts: [
        [4, "Draw a Venn diagram to represent this information.", ["M1: 5 in the centre, then 13, 6 and 9 for exactly two", "M1: subtracts to find one of the regions for exactly one item", "A1: tea only 21, cake only 11, sandwich only 10", "B1: 15 outside"], { msFig: venn([[150, 90, 65, "Tea", -40, -72], [240, 90, 65, "Cake", 40, -72], [195, 165, 65, "Sandwich", 96, 44]], [[125, 75, "21"], [265, 75, "11"], [195, 195, "10"], [195, 68, "13"], [237, 135, "6"], [152, 135, "9"], [195, 112, "5"], [350, 235, "15"]], { h: 256 }) }],
        [1, "Find the probability that a customer chosen at random buys exactly two of the three.", ["B1: $\\frac{28}{90} = \\frac{14}{45}$ (or awrt 0.311)"]],
        [2, "Determine whether buying tea and buying a sandwich are independent.", ["M1: $\\frac{48}{90} \\times \\frac{30}{90} = \\frac{8}{45}$ (0.178) and $\\frac{14}{90}$ (0.156)", "A1: they are not equal, so not independent"]]
      ], arch: "m.venn" }],
      [2, 4, "A fair ten-sided die has faces numbered 1 to 10. $E$ is the event that the score is even, $T$ that it is a multiple of 3, and $H$ that it is more than 6.", [], { parts: [
        [2, "Show that $E$ and $H$ are independent.", ["M1: $P(E) = 0.5$, $P(H) = 0.4$ and $P(E \\cap H) = 0.2$ (8 and 10)", "A1*: $0.5 \\times 0.4 = 0.2 = P(E \\cap H)$, so they are independent"]],
        [2, "Determine whether $E$ and $T$ are independent.", ["M1: $P(T) = 0.3$, $P(E \\cap T) = 0.1$ (6 only) and $0.5 \\times 0.3 = 0.15$", "A1: $0.1 \\ne 0.15$, so not independent"]]
      ], arch: "m.independence" }],
      [2, 5, "The probabilities of the events $A$, $B$ and $C$ are shown on the Venn diagram, where $x$ and $y$ are constants. $P(B) = 0.5$.", [], { parts: [
        [2, "Find the value of $x$ and the value of $y$.", ["B1: $x = 0.5 - 0.12 - 0.08 = 0.3$", "B1: $y = 1 - (0.25 + 0.12 + 0.3 + 0.08 + 0.1) = 0.15$"]],
        [3, "Determine whether $B$ and $C$ are independent.", ["M1: $P(C) = 0.08 + 0.15 = 0.23$", "M1: $0.5 \\times 0.23 = 0.115$ and $P(B \\cap C) = 0.08$", "A1: $0.115 \\ne 0.08$, so not independent"]]
      ], arch: "m.venn", fig: venn([[120, 105, 65, "A", -48, -54], [220, 105, 65, "B", 0, -78], [320, 105, 65, "C", 48, -54]], [[95, 105, "0.25"], [170, 105, "0.12"], [220, 105, "x"], [270, 105, "0.08"], [345, 105, "y"], [425, 190, "0.1"]], { w: 460 }) }],
      [2, 4, "The time, $T$ minutes, that a delivery takes has a distribution that is symmetrical about 25, with $P(T < 18) = 0.15$. Deliveries are independent. Find the probability that, of two deliveries, exactly one takes between 18 and 32 minutes.", ["B1: $P(T > 32) = 0.15$ by symmetry", "M1: $P(18 < T < 32) = 1 - 0.15 - 0.15 = 0.7$", "M1: $2 \\times 0.7 \\times 0.3$", "A1: 0.42"], { arch: "m.independence" }],
      [3, 8, "$P(A) = 0.2$, $P(B) = 0.35$ and $P(C) = 0.4$. The events $A$ and $B$ are mutually exclusive, $A$ and $C$ are independent, and $P(B \\cap C) = 0.15$.", [], { parts: [
        [5, "Draw a Venn diagram to show the events, with the probability of each region.", ["B1: $A$ and $B$ drawn without an overlap, both meeting $C$", "M1: $P(A \\cap C) = 0.2 \\times 0.4 = 0.08$", "A1: $A$ only 0.12 and $B$ only 0.2", "A1: $C$ only $0.4 - 0.08 - 0.15 = 0.17$", "B1: 0.28 outside"], { msFig: venn([[120, 105, 65, "A", -48, -54], [220, 105, 65, "C", 0, -78], [320, 105, 65, "B", 48, -54]], [[95, 105, "0.12"], [170, 105, "0.08"], [220, 105, "0.17"], [270, 105, "0.15"], [345, 105, "0.2"], [425, 190, "0.28"]], { w: 460 }) }],
        [1, "Find $P(A' \\cap C')$.", ["B1: $0.2 + 0.28 = 0.48$"]],
        [2, "Show that $B$ and $C$ are not independent.", ["M1: $0.35 \\times 0.4 = 0.14$", "A1*: $0.14 \\ne 0.15 = P(B \\cap C)$, so they are not independent"]]
      ], arch: "m.venn" }],
      [3, 7, "Two independent events $R$ and $S$ have $P(R) = 2P(S)$. The probability that neither happens is 0.28.", [], { parts: [
        [5, "Find $P(S)$, showing your working clearly.", ["M1: $P(S) = x$, $P(R) = 2x$, and uses independence: $P(R' \\cap S') = P(R')P(S')$ or $P(R \\cap S) = 2x^2$", "M1: $(1 - 2x)(1 - x) = 0.28$, or $2x + x - 2x^2 = 0.72$", "A1: $2x^2 - 3x + 0.72 = 0$", "M1: solves: $x = 0.3$ or $x = 1.2$", "A1: $P(S) = 0.3$, as a probability cannot be more than 1"]],
        [2, "Find the probability that exactly one of $R$ and $S$ happens.", ["M1: $0.6 \\times 0.7 + 0.4 \\times 0.3$", "A1: 0.54"]]
      ], arch: "m.independence" }]
    ]
  };

  /* ================= S3.2 Conditional probability ================= */
  L["S3.2"] = {
    archetypes: [{
      id: "m.tree-diagrams",
      rules: ["Multiply along the branches, add the paths. The branches from one point add to 1.",
        "The second set of branches carries conditional probabilities: \"given what happened first\".",
        "To turn a condition round: one path divided by the sum of all the paths that satisfy the condition.",
        "\"At least one\" is quickest as $1 - P(\\text{none})$.",
        "In a two-way table the condition picks the row or the column, and its total is the denominator."],
      traps: [{ text: "Leaving the second probabilities unchanged when items are not replaced." },
        { text: "Dividing by the wrong total: in $P(A \\mid F)$ the denominator is $P(F)$, the event after the bar." },
        { text: "Counting only one order: \"one of each\" is two paths." }],
      variations: [
        { v: "A", t: "Three branches, then turn the condition round", m: 6,
          q: "A garden centre buys 45% of its shrubs from grower P, 30% from Q and 25% from R. After one winter, 6% of the shrubs from P, 10% of those from Q and 4% of those from R have died. A shrub is chosen at random. (a) Draw a tree diagram and find the probability that it has died. (4) (b) Given that the shrub has died, find the probability that it came from Q. (2)",
          steps: [["(a) First branches 0.45, 0.3 and 0.25.", "B1", "The growers"],
            ["Second branches 0.06, 0.1 and 0.04 for died; 0.94, 0.9 and 0.96 for survived.", "B1", "All six", tree([["P", "0.45"], ["Q", "0.3"], ["R", "0.25"]], [[["died", "0.06"], ["alive", "0.94"]], [["died", "0.1"], ["alive", "0.9"]], [["died", "0.04"], ["alive", "0.96"]]])],
            ["$0.45 \\times 0.06 + 0.3 \\times 0.1 + 0.25 \\times 0.04$", "M1", "Three products added"],
            ["$= 0.027 + 0.03 + 0.01 = 0.067$", "A1", "cao"],
            ["(b) $\\frac{0.3 \\times 0.1}{0.067}$", "M1", "The $Q$ path over their (a)"],
            ["$= \\frac{30}{67} = 0.448$", "A1", "awrt 0.448"]] },
        { v: "B", t: "Without replacement, with a condition", m: 6,
          q: "A box contains 7 dark and 5 milk chocolates. Two are taken at random without replacement. (a) Find the probability that at least one is dark. (3) (b) Given that at least one is dark, find the probability that both are dark. (3)",
          steps: [["(a) $P(\\text{both milk}) = \\frac{5}{12} \\times \\frac{4}{11}$", "M1", "Second probability has one fewer milk and one fewer in total"],
            ["$P(\\text{at least one dark}) = 1 - \\frac{5}{33}$", "M1", "The complement"],
            ["$= \\frac{28}{33}$", "A1", "Or awrt 0.848"],
            ["(b) $P(\\text{both dark}) = \\frac{7}{12} \\times \\frac{6}{11} = \\frac{7}{22}$", "B1", "Both dark is part of \"at least one dark\""],
            ["$\\frac{7}{22} \\div \\frac{28}{33}$", "M1", "Divides by their (a)"],
            ["$= \\frac{3}{8}$", "A1", "Or 0.375"]] },
        { v: "C", t: "Find a missing branch", m: 5,
          q: "Each morning the probability that it is raining is 0.3. When it is raining, the probability that Nia's bus is late is 0.4. When it is not raining, the probability that the bus is late is $r$. Over a long period the bus is late on 19% of mornings. (a) Find the value of $r$. (3) (b) The bus is late one morning. Find the probability that it is raining. (2)",
          fig: tree([["rain", "0.3"], ["dry", "0.7"]], [[["late", "0.4"], ["not late", "0.6"]], [["late", "r"], ["not late", "1 − r"]]]),
          steps: [["(a) $0.3 \\times 0.4 + 0.7r$", "M1", "Two paths to \"late\""],
            ["$0.12 + 0.7r = 0.19$", "M1", "Set equal to the overall probability"],
            ["$r = 0.1$", "A1", "cao"],
            ["(b) $\\frac{0.3 \\times 0.4}{0.19}$", "M1", "Rain and late, over late"],
            ["$= \\frac{12}{19} = 0.632$", "A1", "awrt 0.632"]] },
        { v: "D", t: "A two-way table", m: 5,
          q: "The table shows whether the 240 members of a gym go to classes.\n\n| Age | Classes | No classes |\n|---|---|---|\n| Under 30 | 54 | 30 |\n| 30 to 50 | 36 | 48 |\n| Over 50 | 48 | 24 |\n\nA member is chosen at random. Find the probability that the member (a) goes to classes, (1) (b) is under 30, given that they go to classes, (2) (c) does not go to classes, given that they are over 50. (2)",
          steps: [["(a) $\\frac{54 + 36 + 48}{240} = \\frac{138}{240} = 0.575$", "B1", "Column total over the grand total"],
            ["(b) $\\frac{54}{138}$", "M1", "The \"Classes\" column is the condition"],
            ["$= \\frac{9}{23} = 0.391$", "A1", "awrt 0.391"],
            ["(c) $\\frac{24}{48 + 24}$", "M1", "The \"Over 50\" row is the condition"],
            ["$= \\frac{1}{3}$", "A1", "cao"]] }
      ]
    }, {
      id: "m.conditional", title: "Use the conditional probability formula", match: "conditional",
      rules: ["$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$: the event after the bar goes underneath.",
        "On a Venn diagram, shade $B$, then ask what fraction of it is also in $A$.",
        "$P(A \\mid B')$ has everything outside $B$ underneath.",
        "A conditional probability that is given is an equation: write it with the unknown, clear the fraction, solve.",
        "Greatest and least values: work out how far the overlap can go, using $0 \\le$ every region and total 1."],
      traps: [{ text: "Treating $P(A \\mid B)$ and $P(B \\mid A)$ as the same." },
        { text: "Giving $P(A \\cap B)$ as the answer to \"given that\"." }],
      variations: [
        { v: "A", t: "All from three facts", m: 6,
          q: "$P(A) = 0.45$, $P(B) = 0.6$ and $P(A \\mid B) = 0.3$. Find (a) $P(A \\cap B)$, (1) (b) $P(A \\cup B)$, (1) (c) $P(B \\mid A)$, (1) (d) $P(A \\mid B')$. (2) (e) State, with a reason, whether $A$ and $B$ are independent. (1)",
          steps: [["(a) $0.6 \\times 0.3 = 0.18$", "B1", "Multiply by the probability of the condition"],
            ["(b) $0.45 + 0.6 - 0.18 = 0.87$", "B1", "Addition rule"],
            ["(c) $\\frac{0.18}{0.45} = 0.4$", "B1", "Now $A$ is underneath"],
            ["(d) $\\frac{0.45 - 0.18}{1 - 0.6}$", "M1", "$A$ only, over everything outside $B$"],
            ["$= 0.675$", "A1", "cao"],
            ["(e) Not independent, as $P(A \\mid B) = 0.3$ but $P(A) = 0.45$", "B1", "Two numbers and the conclusion"]] },
        { v: "B", t: "A conditional probability gives an equation", m: 5,
          q: "On the Venn diagram, $x$ and $y$ are constants. Given that $P(A \\mid B) = 0.45$, (a) find the values of $x$ and $y$, (4) (b) find $P(A \\mid B')$. (1)",
          fig: venn([[140, 105, 70, "A", -52, -58], [235, 105, 70, "B", 52, -58]], [[110, 105, "x"], [187, 105, "0.18"], [265, 105, "y"], [345, 185, "0.22"]]),
          steps: [["(a) $\\frac{0.18}{0.18 + y} = 0.45$", "M1", "The overlap over all of $B$"],
            ["$0.18 + y = \\frac{0.18}{0.45} = 0.4$, so $y = 0.22$", "A1", "Clears the fraction"],
            ["$x = 1 - 0.22 - 0.4$", "M1", "Total is 1"],
            ["$x = 0.38$", "A1", "cao"],
            ["(b) $\\frac{0.38}{0.38 + 0.22} = \\frac{19}{30}$", "B1", "Or awrt 0.633"]] },
        { v: "C", t: "Greatest and least values", m: 5,
          q: "$P(A) = 0.7$ and $P(B) = 0.5$. (a) Find the greatest and the least possible values of $P(A \\cap B)$. (3) (b) Hence find the range of possible values of $P(A \\mid B)$. (2)",
          steps: [["(a) The greatest is 0.5, when $B$ lies completely inside $A$.", "B1", "The overlap cannot be more than the smaller event"],
            ["$P(A \\cup B) \\le 1$, so $0.7 + 0.5 - P(A \\cap B) \\le 1$", "M1", "The union cannot be more than 1"],
            ["The least is 0.2.", "A1", "So the events must overlap"],
            ["(b) $P(A \\mid B) = \\frac{P(A \\cap B)}{0.5}$", "M1", "Divides each end by 0.5"],
            ["$0.4 \\le P(A \\mid B) \\le 1$", "A1", "Both ends"]] },
        { v: "D", t: "Exactly one, given at least one", m: 4,
          q: "Two smoke alarms work independently. In a test, the first sounds with probability 0.6 and the second with probability 0.3. Given that at least one of them sounds, find the probability that exactly one sounds.",
          steps: [["$P(\\text{at least one}) = 1 - 0.4 \\times 0.7 = 0.72$", "B1", "The condition: the denominator"],
            ["$P(\\text{exactly one}) = 0.6 \\times 0.7 + 0.4 \\times 0.3 = 0.54$", "M1", "Two paths"],
            ["$\\frac{0.54}{0.72}$", "M1", "\"Exactly one\" is part of \"at least one\", so it is the numerator"],
            ["$= 0.75$", "A1", "cao"]] }
      ]
    }],
    practice: [
      [1, 3, "$P(A) = 0.4$, $P(B) = 0.3$ and $P(A \\cap B) = 0.12$.", [], { parts: [
        [1, "Find $P(A \\mid B)$.", ["B1: $\\frac{0.12}{0.3} = 0.4$"]],
        [1, "State what this shows about $A$ and $B$.", ["B1: they are independent, as $P(A \\mid B) = P(A)$"]],
        [1, "Find $P(B \\mid A')$.", ["B1: $\\frac{0.3 - 0.12}{0.6} = 0.3$"]]
      ], arch: "m.conditional" }],
      [1, 3, "A drawer contains 5 black socks and 4 grey socks. Two socks are taken at random without replacement. Find the probability that they are the same colour.", ["M1: $\\frac{5}{9} \\times \\frac{4}{8}$ or $\\frac{4}{9} \\times \\frac{3}{8}$", "M1: adds the two products", "A1: $\\frac{32}{72} = \\frac{4}{9}$"], { arch: "m.tree-diagrams" }],
      [2, 5, "2% of the bolts made by a machine are cracked. A scanner rejects 95% of the cracked bolts, but it also rejects 8% of the bolts that are not cracked.", [], { parts: [
        [2, "Find the probability that a bolt chosen at random is rejected.", ["M1: $0.02 \\times 0.95 + 0.98 \\times 0.08$", "A1: 0.0974"]],
        [2, "Given that a bolt is rejected, find the probability that it is cracked.", ["M1: $\\frac{0.019}{0.0974}$", "A1: 0.195 (awrt)"]],
        [1, "Comment on the usefulness of the scanner.", ["B1: about 80% of the bolts that it rejects are not cracked, so many good bolts would be wasted (or need a second check)"]]
      ], arch: "m.tree-diagrams" }],
      [2, 5, "The Venn diagram shows the probabilities of three events.", [], { parts: [
        [1, "Find $P(A \\mid B)$.", ["B1: $\\frac{0.14}{0.4} = 0.35$"]],
        [2, "Find $P(A \\mid B')$.", ["M1: $\\frac{0.22}{1 - 0.4}$", "A1: $\\frac{11}{30}$ (or awrt 0.367)"]],
        [2, "Find $P(B \\mid A \\cup C)$.", ["M1: $\\frac{0.14 + 0.16}{0.22 + 0.14 + 0.16 + 0.08}$", "A1: 0.5"]]
      ], arch: "m.conditional", fig: venn([[120, 105, 65, "A", -48, -54], [220, 105, 65, "B", 0, -78], [320, 105, 65, "C", 48, -54]], [[95, 105, "0.22"], [170, 105, "0.14"], [220, 105, "0.1"], [270, 105, "0.16"], [345, 105, "0.08"], [425, 190, "0.3"]], { w: 460 }) }],
      [2, 5, "A box contains $n$ batteries, of which 4 are flat. Two batteries are taken at random without replacement. The probability that exactly one of them is flat is $\\frac{8}{15}$.", [], { parts: [
        [3, "Show that $n^2 - 16n + 60 = 0$.", ["M1: $2 \\times \\frac{4}{n} \\times \\frac{n - 4}{n - 1}$ (both orders, one battery fewer the second time)", "M1: sets it equal to $\\frac{8}{15}$ and clears the fractions: $15(n - 4) = n(n - 1)$", "A1*: $n^2 - 16n + 60 = 0$ (cso)"]],
        [2, "Fewer than half of the batteries are flat. Hence find the value of $n$, giving a reason for your choice.", ["M1: solves: $n = 6$ or $n = 10$", "A1: $n = 10$, as with $n = 6$ more than half (4 out of 6) would be flat"]]
      ], arch: "m.tree-diagrams" }],
      [3, 8, "In a game, a player has a first shot at a target. If she misses, she has a second shot; if she hits, she stops. The probability that she hits with her first shot is 0.7. The probability that she hits the target in a game is 0.88.", [], { parts: [
        [2, "Find the probability that she hits with her second shot, given that she misses with her first.", ["M1: $0.7 + 0.3p = 0.88$", "A1: $p = 0.6$"]],
        [2, "Given that she hits the target in a game, find the probability that she needed only one shot.", ["M1: $\\frac{0.7}{0.88}$", "A1: $\\frac{35}{44}$ (or awrt 0.795)"]],
        [4, "She plays two independent games. Given that she hits the target in at least one of them, find the probability that she hits it in both.", ["M1: $0.88^2$ ($= 0.7744$)", "M1: $1 - 0.12^2$ ($= 0.9856$)", "M1: divides the first by the second", "A1: $\\frac{11}{14}$ (or awrt 0.786)"]]
      ], arch: "m.tree-diagrams" }],
      [3, 7, "The Venn diagram shows two events $A$ and $B$, where $x$, $y$ and $z$ are constants. $P(A \\mid B) = 0.4$ and $P(B \\mid A') = 0.75$.", [], { parts: [
        [5, "Find the values of $x$, $y$ and $z$.", ["M1: $\\frac{0.2}{0.2 + y} = 0.4$", "A1: $y = 0.3$", "M1: $\\frac{y}{y + z} = 0.75$ with their $y$", "A1: $z = 0.1$", "B1: $x = 1 - 0.2 - 0.3 - 0.1 = 0.4$"]],
        [2, "Determine whether $A$ and $B$ are independent.", ["M1: $P(A) = 0.6$, compared with $P(A \\mid B) = 0.4$ (or $0.6 \\times 0.5 = 0.3$ with 0.2)", "A1: not equal, so not independent"]]
      ], arch: "m.conditional", fig: venn([[140, 105, 70, "A", -52, -58], [235, 105, 70, "B", 52, -58]], [[110, 105, "x"], [187, 105, "0.2"], [265, 105, "y"], [345, 185, "z"]]) }],
      [3, 6, "$P(C) = 0.35$, $P(D) = 0.6$ and $P(C \\cap D) = k$.", [], { parts: [
        [2, "Find the range of possible values of $k$.", ["B1: $k \\le 0.35$ (the smaller event)", "B1: $k \\ge 0$, as $0.35 + 0.6 = 0.95$ is less than 1, so the events need not overlap"]],
        [2, "Find, in terms of $k$, an expression for $P(C \\mid D')$, and hence its greatest possible value.", ["M1: $\\frac{0.35 - k}{0.4}$", "A1: 0.875, when $k = 0$"]],
        [2, "Find the value of $k$ for which $P(C \\mid D) = P(C \\mid D')$, and state what this means about $C$ and $D$.", ["M1: $\\frac{k}{0.6} = \\frac{0.35 - k}{0.4}$", "A1: $k = 0.21$: $C$ and $D$ are independent"]]
      ], arch: "m.conditional" }]
    ]
  };

  /* ================= S3.3 Modelling with probability ================= */
  L["S3.3"] = {
    archetypes: [{
      id: "m.probability-model", title: "Criticise a probability model and improve it", match: "model|assum",
      rules: ["Three assumptions to look for: outcomes equally likely (fair), trials independent, probability constant.",
        "Name the assumption in the words of the question, then say why it may fail HERE.",
        "To test a model against data, work out what the model predicts and put the two numbers side by side.",
        "An improvement is specific: a new probability, a condition on the day before, a different range of values.",
        "Any model that gives a probability below 0 or above 1 has failed for those values."],
      traps: [{ text: "\"It may be biased\" with no context. Say what is not fair and what evidence there is." },
        { text: "Calling a model wrong because the data are not exactly equal to the prediction. Small differences are expected by chance." }],
      variations: [
        { v: "A", t: "Name the assumptions", m: 4,
          q: "Three friends were born in different years. Lena models the probability that at least two of them have birthdays in the same month as $1 - \\frac{11}{12} \\times \\frac{10}{12}$. (a) Calculate this probability. (1) (b) State two assumptions that Lena has made. (2) (c) Explain why one of them is not exactly true. (1)",
          steps: [["(a) $1 - \\frac{110}{144} = \\frac{17}{72}$", "B1", "Or awrt 0.236"],
            ["(b) A person is equally likely to be born in each of the 12 months.", "B1", "Fair outcomes"],
            ["The friends' birthdays are independent of each other.", "B1", "Independence"],
            ["(c) The months have different numbers of days, so a birthday is less likely in February than in a month with 31 days.", "B1", "Or births are more common at some times of year"]] },
        { v: "B", t: "Test a model with data", m: 5,
          q: "A bottle top is thrown and lands either flat side up or flat side down. Milo's model is that the two are equally likely. In 400 throws the top lands flat side up 148 times. (a) Comment on the suitability of Milo's model. (2) (b) Suggest a better value for the probability of flat side up, and use it to find the probability that at least one of three throws lands flat side up. (3)",
          steps: [["(a) The model predicts $400 \\times 0.5 = 200$.", "M1", "A number to compare"],
            ["148 is much less than 200 for so many throws, so the model is not suitable.", "A1", "Comparison and verdict"],
            ["(b) $\\frac{148}{400} = 0.37$", "B1", "Relative frequency"],
            ["$1 - 0.63^3$", "M1", "At least one"],
            ["$= 0.750$", "A1", "awrt 0.750; Milo's model gives 0.875"]] },
        { v: "C", t: "A more realistic assumption", m: 5,
          q: "In April the probability of rain on any day in a town is 0.4. (a) Assuming that days are independent, find the probability that both days of a weekend are dry. (1) (b) Give a reason why this assumption may not be realistic. (1) (c) Records show that when Saturday is dry, the probability of rain on Sunday is only 0.25. Find a better value for the probability that both days are dry, and state the effect of the assumption of independence on the first answer. (3)",
          steps: [["(a) $0.6^2 = 0.36$", "B1", "Independent days"],
            ["(b) Weather often stays the same for several days, so a dry day is more likely to be followed by another dry day.", "B1", "Why independence fails, in context"],
            ["(c) $0.6 \\times (1 - 0.25)$", "M1", "Uses the conditional probability"],
            ["$= 0.45$", "A1", "cao"],
            ["The assumption of independence gave a probability that was too low.", "B1", "The effect of the more realistic assumption"]] },
        { v: "D", t: "Where does the model break down?", m: 4,
          q: "The probability that Kofi scores with a basketball shot from $d$ metres is modelled by $p = 1.2 - 0.05d$. (a) Find the probability that he scores from 8 m. (1) (b) Find the range of values of $d$ for which the model could be valid. (2) (c) Give one other factor that the model does not take into account. (1)",
          steps: [["(a) $1.2 - 0.4 = 0.8$", "B1", "cao"],
            ["(b) $0 \\le 1.2 - 0.05d \\le 1$", "M1", "A probability is between 0 and 1"],
            ["$4 \\le d \\le 24$", "A1", "Below 4 m it gives more than 1"],
            ["(c) For example the angle of the shot, tiredness, or whether another player is in the way.", "B1", "A sensible factor in context"]] }
      ]
    }, {
      id: "m.relative-frequency", title: "Estimate a probability from data and predict with it", match: "relative frequency|expected frequency",
      rules: ["Relative frequency $= \\frac{\\text{number of times it happened}}{\\text{number of trials}}$. It is an estimate of the probability.",
        "The more trials, the better the estimate. To combine experiments, add the counts, then divide.",
        "Expected frequency $= n \\times p$. It is an average and need not be a whole number.",
        "Say whether the conditions of the prediction are the same as those of the experiment."],
      traps: [{ text: "Averaging relative frequencies from samples of different sizes instead of adding the counts." },
        { text: "Rounding a probability before it is multiplied by a large number." }],
      variations: [
        { v: "A", t: "Predict from an experiment", m: 4,
          q: "In a laboratory, 435 of 500 seeds germinate. (a) Estimate the probability that a seed germinates. (1) (b) A gardener plants 1200 of these seeds. Estimate how many will germinate. (2) (c) Give a reason why the number could be much smaller. (1)",
          steps: [["(a) $\\frac{435}{500} = 0.87$", "B1", "Relative frequency"],
            ["(b) $1200 \\times 0.87$", "M1", "Expected frequency"],
            ["$= 1044$", "A1", "cao"],
            ["(c) The laboratory has controlled conditions; outdoors, cold weather or birds would lower the probability.", "B1", "The conditions are not the same"]] },
        { v: "B", t: "Combine experiments", m: 4,
          q: "Three students each drop a drawing pin several times and record how often it lands point up.\n\n| Student | Drops | Point up |\n|---|---|---|\n| Asha | 10 | 6 |\n| Ben | 50 | 24 |\n| Cleo | 400 | 172 |\n\n(a) State, with a reason, whose results give the best estimate of the probability of point up. (1) (b) Use all the results to find a better estimate. (2) (c) State an assumption you have made. (1)",
          steps: [["(a) Cleo's, because she had the largest number of trials.", "B1", "Name and reason"],
            ["(b) $\\frac{6 + 24 + 172}{10 + 50 + 400}$", "M1", "Adds the counts first"],
            ["$= \\frac{202}{460} = 0.439$", "A1", "awrt 0.439"],
            ["(c) The three pins (and the ways of dropping them) are the same.", "B1", "The probability is constant across the experiments"]],
          trap: "The mean of 0.6, 0.48 and 0.43 gives ten drops as much weight as 400." },
        { v: "C", t: "Is the spinner fair?", m: 5,
          q: "A spinner has five equal sections numbered 1 to 5. It is spun 250 times.\n\n| Score | 1 | 2 | 3 | 4 | 5 |\n|---|---|---|---|---|---|\n| Frequency | 41 | 62 | 48 | 53 | 46 |\n\n(a) Find the frequency of each score that is expected if the spinner is fair. (1) (b) Comment on whether the results suggest that the spinner is biased. (2) (c) Use the results to estimate the probability of an odd score, and compare it with the probability for a fair spinner. (2)",
          steps: [["(a) $\\frac{250}{5} = 50$", "B1", "Equally likely"],
            ["(b) Most of the frequencies are near 50, but 2 has come up 12 more times than expected and 1 has come up 9 fewer.", "B1", "Uses the numbers"],
            ["Some variation is expected by chance, so there may be a small bias towards 2 but more spins are needed.", "B1", "A sensible, careful conclusion"],
            ["(c) $\\frac{41 + 48 + 46}{250} = 0.54$", "B1", "Relative frequency"],
            ["This is less than the 0.6 for a fair spinner.", "B1", "Three of the five scores are odd"]] }
      ]
    }],
    practice: [
      [1, 2, "A model for a queue says that each customer pays by card with probability 0.8, independently of the others. Give one reason, in context, why the independence might not be realistic.", ["B1: identifies that one customer's choice may be linked to another's", "B1: a reason, e.g. families or friends shop together and pay in the same way, or the card machine may stop working for everyone"], { arch: "m.probability-model" }],
      [1, 3, "A biscuit factory checks 250 packets and finds that 15 are underweight.", [], { parts: [
        [1, "Estimate the probability that a packet is underweight.", ["B1: $\\frac{15}{250} = 0.06$"]],
        [2, "Estimate the number of underweight packets in a day's output of 4300.", ["M1: $4300 \\times 0.06$", "A1: 258"]]
      ], arch: "m.relative-frequency" }],
      [2, 5, "A student guesses the answers to a quiz of five questions, each with four options. She models the probability that she gets a question right as 0.25.", [], { parts: [
        [2, "Use the model to find the probability that she gets at least one right.", ["M1: $1 - 0.75^5$", "A1: 0.763 (awrt)"]],
        [1, "State an assumption that the model makes about each question.", ["B1: each of the four options is equally likely to be chosen (or to be right)"]],
        [2, "She can in fact rule out one wrong option in every question. Find a better value for the probability, and state the effect on your first answer.", ["B1: $\\frac{1}{3}$", "B1: it increases (to 0.868)"]]
      ], arch: "m.probability-model" }],
      [2, 4, "A computer has two independent back-up systems. Each fails on a given day with probability 0.05.", [], { parts: [
        [1, "Find the probability that both fail on the same day.", ["B1: $0.0025$"]],
        [1, "Give a reason why the failures may not be independent.", ["B1: a common cause, e.g. a power cut or a fire could stop both"]],
        [2, "Tests show that when one system fails, the other fails with probability 0.3. Find a better value for the probability that both fail, and state how many times greater it is than the first.", ["M1: $0.05 \\times 0.3 = 0.015$", "A1: 6 times greater"]]
      ], arch: "m.probability-model" }],
      [2, 4, "The probability that a plant survives when it is given $w$ litres of water a week is modelled by $p = 0.3w$.", [], { parts: [
        [1, "Find the probability of survival for a plant given 2.5 litres a week.", ["B1: 0.75"]],
        [2, "Find the greatest value of $w$ for which the model could be valid.", ["M1: $0.3w \\le 1$", "A1: $w = \\frac{10}{3}$ (3.33)"]],
        [1, "Explain why the model is unlikely to be suitable near this value.", ["B1: it says that survival becomes certain, but too much water can harm a plant (or other causes can kill it)"]]
      ], arch: "m.probability-model" }],
      [2, 4, "Two factories test the same type of lamp. In factory X, 12 of 80 lamps fail within a year. In factory Y, 54 of 600 lamps fail.", [], { parts: [
        [2, "Use both sets of results to estimate the probability that a lamp fails within a year.", ["M1: $\\frac{12 + 54}{80 + 600}$", "A1: 0.0971 (awrt)"]],
        [2, "Explain why it might be better not to combine the results.", ["B1: the relative frequencies, 0.15 and 0.09, are quite different", "B1: the lamps or the test conditions may differ between the factories, so the probability may not be the same"]]
      ], arch: "m.relative-frequency" }],
      [3, 8, "A footballer has taken 60 penalties and scored 45. Sam models the number of goals from her next penalties by assuming that she scores each one with a constant probability, independently.", [], { parts: [
        [3, "Use Sam's model to find the probability that she scores at least two of her next three penalties.", ["B1: $p = 0.75$", "M1: $0.75^3 + 3 \\times 0.75^2 \\times 0.25$", "A1: 0.844 (awrt)"]],
        [3, "A second model says that she scores the first penalty with probability 0.75, but that the probability falls to 0.6 for a penalty that follows a miss and rises to 0.8 for one that follows a goal. Find the probability, using this model, that she scores exactly one of her next two.", ["M1: goal then miss, $0.75 \\times 0.2$, or miss then goal, $0.25 \\times 0.6$", "M1: adds both", "A1: 0.3"]],
        [2, "State which assumption of Sam's model the second model changes, and give a reason why the change may be realistic.", ["B1: independence (the result of one penalty now affects the next)", "B1: her confidence may rise after a goal and fall after a miss"]]
      ], arch: "m.probability-model" }]
    ]
  };

  /* ================= S4.1 Discrete distributions and the binomial ================= */
  L["S4.1"] = {
    archetypes: [{
      id: "m.binomial-prob",
      rules: ["Write the model first: $X \\sim \\mathrm{B}(n, p)$, with both numbers.",
        "Rewrite the question for the calculator: $P(X \\ge 5) = 1 - P(X \\le 4)$ and $P(6 \\le X < 10) = P(X \\le 9) - P(X \\le 5)$.",
        "Conditions, in context: a fixed number of trials, two outcomes, independent, constant probability.",
        "When a \"success\" is itself a binomial event, find its probability first and use it, unrounded, as the $p$ of a second binomial.",
        "Give probabilities to at least 3 significant figures."],
      traps: [{ text: "Using $1 - P(X \\le 5)$ for $P(X \\ge 5)$. List the whole numbers you want." },
        { text: "Stating \"only two outcomes\" when asked for an assumption that might fail. Choose independence or constant probability, in context." },
        { text: "Rounding the first probability to 2 figures before it is used in a second binomial." }],
      variations: [
        { v: "A", t: "Point, tail and interval", m: 5,
          q: "The random variable $X \\sim \\mathrm{B}(30, 0.22)$. Find (a) $P(X = 5)$, (1) (b) $P(X > 4)$, (2) (c) $P(6 \\le X < 10)$. (2)",
          steps: [["(a) $0.147$", "B1", "awrt 0.147, from the calculator or $\\binom{30}{5}0.22^5 \\times 0.78^{25}$"],
            ["(b) $1 - P(X \\le 4) = 1 - 0.1787\\ldots$", "M1", "The complement of 4 or fewer"],
            ["$= 0.821$", "A1", "awrt 0.821"],
            ["(c) $P(X \\le 9) - P(X \\le 5)$", "M1", "The values 6, 7, 8 and 9"],
            ["$= 0.570$", "A1", "awrt 0.570"]] },
        { v: "B", t: "Is the binomial a good model?", m: 6,
          q: "On average 6% of the people who book a place on a guided walk do not turn up. For one walk 45 people have booked. (a) Suggest a suitable model for the number who do not turn up. (1) (b) State one assumption needed for this model, and explain why it may not hold. (2) (c) Find the probability that (i) exactly 3, (ii) more than 4 do not turn up. (3)",
          steps: [["(a) $X \\sim \\mathrm{B}(45, 0.06)$", "B1", "Both numbers"],
            ["(b) Whether one person turns up is independent of whether any other person does.", "B1", "In context; constant probability also scores"],
            ["Families and friends book together, so if one stays away the others may too.", "B1", "Why it could fail here"],
            ["(c) (i) $P(X = 3) = 0.228$", "B1", "awrt 0.228"],
            ["(ii) $1 - P(X \\le 4)$", "M1", "More than 4 starts at 5"],
            ["$= 0.131$", "A1", "awrt 0.131"]] },
        { v: "C", t: "A binomial of binomials", m: 5,
          q: "A manufacturer sells batteries in packs of 12. Each battery is faulty with probability 0.08, independently. (a) Find the probability that a pack contains at least 2 faulty batteries. (2) (b) A shop buys 20 packs. Find the probability that more than 5 of them contain at least 2 faulty batteries. (3)",
          steps: [["(a) $X \\sim \\mathrm{B}(12, 0.08)$ and $P(X \\ge 2) = 1 - P(X \\le 1)$", "M1", "Model and complement"],
            ["$= 0.2486\\ldots$", "A1", "awrt 0.249"],
            ["(b) $Y \\sim \\mathrm{B}(20, 0.2486\\ldots)$", "M1", "A new count: packs, not batteries"],
            ["$P(Y > 5) = 1 - P(Y \\le 5)$", "M1", "Six or more packs"],
            ["$= 0.378$", "A1", "awrt 0.378 (0.379 if 0.249 is used)"]] },
        { v: "D", t: "Find the number of trials", m: 4,
          q: "The probability that a scratch card wins a prize is 0.15. Find the least number of cards that must be bought so that the probability of winning at least one prize is more than 0.95.",
          steps: [["$P(\\text{at least one}) = 1 - 0.85^n$", "M1", "Complement of no prizes"],
            ["$0.85^n < 0.05$", "A1", "The inequality reversed correctly"],
            ["$n > \\frac{\\log 0.05}{\\log 0.85} = 18.4\\ldots$", "M1", "Logs or trial: $0.85^{18} = 0.0536$, $0.85^{19} = 0.0456$"],
            ["$n = 19$", "A1", "A whole number"]],
          methods: [{ name: "Logarithms", rec: true, when: "Always gives the value at once.", lines: [["$0.85^n < 0.05$", "M1 A1"], ["$n > \\frac{\\log 0.05}{\\log 0.85} = 18.4$, so 19", "M1 A1"]], slip: "$\\log 0.85$ is negative, so the inequality turns round when you divide." },
            { name: "Trial on the calculator", when: "Accepted if BOTH sides of the boundary are shown.", lines: [["$1 - 0.85^{18} = 0.946$ and $1 - 0.85^{19} = 0.954$", "M1 A1 M1"], ["19", "A1"]] }] }
      ]
    }, {
      id: "m.discrete",
      rules: ["All the probabilities add to 1. Substitute every value of $x$, add, and solve for the constant.",
        "For two observations, list every pair that gives the total, in both orders, multiply within a pair, then add.",
        "\"Until\" means a stopping rule: failures first, then the success. There is no fixed $n$, so it is not binomial.",
        "Discrete uniform: $n$ values, each with probability $\\frac{1}{n}$.",
        "Exact fractions are safest, and are needed when the question says \"exact\"."],
      traps: [{ text: "Missing the second order: a total of 7 from 2 and 5 can also be 5 and 2." },
        { text: "Substituting only the largest value when finding $k$ from a function." }],
      variations: [
        { v: "A", t: "Find the constant in a function", m: 4,
          q: "The discrete random variable $X$ has probability function $P(X = x) = k(x^2 + 1)$ for $x = 1, 2, 3, 4$. (a) Show that $k = \\frac{1}{34}$. (2) (b) Find $P(X \\ge 3)$. (2)",
          steps: [["(a) $2k + 5k + 10k + 17k = 1$", "M1", "All four values substituted, sum equal to 1"],
            ["$34k = 1 \\Rightarrow k = \\frac{1}{34}$", "A1*", "Given answer, sum seen"],
            ["(b) $\\frac{10}{34} + \\frac{17}{34}$", "M1", "Values 3 and 4"],
            ["$= \\frac{27}{34}$", "A1", "Or awrt 0.794"]] },
        { v: "B", t: "The total of two observations", m: 5,
          q: "The points, $X$, scored in one turn of a game have the distribution below.\n\n| $x$ | 0 | 1 | 2 | 5 |\n|---|---|---|---|---|\n| $P(X = x)$ | 0.1 | 0.3 | 0.4 | 0.2 |\n\nTwo independent turns are taken. Find the probability that (a) the two scores are equal, (2) (b) the total is at least 6. (3)",
          steps: [["(a) $0.1^2 + 0.3^2 + 0.4^2 + 0.2^2$", "M1", "Four ways to be equal"],
            ["$= 0.3$", "A1", "cao"],
            ["(b) The pairs are (1, 5), (5, 1), (2, 5), (5, 2) and (5, 5).", "M1", "Lists the pairs, both orders"],
            ["$2 \\times 0.3 \\times 0.2 + 2 \\times 0.4 \\times 0.2 + 0.2^2$", "M1", "Products added"],
            ["$= 0.32$", "A1", "cao"]] },
        { v: "C", t: "A stopping rule", m: 5,
          q: "A child picks a card at random from four different cards, looks at it and puts it back. She stops when she picks the star, or after 4 picks. $N$ is the number of picks she makes. (a) Find the probability distribution of $N$. (4) (b) State why $N$ does not have a binomial distribution. (1)",
          steps: [["(a) $P(N = 1) = \\frac{1}{4}$ and $P(N = 2) = \\frac{3}{4} \\times \\frac{1}{4} = \\frac{3}{16}$", "M1", "Misses, then the star"],
            ["$P(N = 3) = \\left(\\frac{3}{4}\\right)^2 \\times \\frac{1}{4} = \\frac{9}{64}$", "A1", "First three correct"],
            ["$P(N = 4) = \\left(\\frac{3}{4}\\right)^3$", "M1", "She stops at 4 whether or not the last is the star: only three misses are needed"],
            ["$= \\frac{27}{64}$, and the four probabilities add to 1.", "A1", "A full table with this value"],
            ["(b) The number of trials is not fixed: she stops when she finds the star.", "B1", "The condition that fails"]],
          trap: "$P(N = 4)$ is not $\\left(\\frac{3}{4}\\right)^3 \\times \\frac{1}{4}$. She also stops after four misses." },
        { v: "D", t: "Recognise the uniform distribution, then count", m: 5,
          q: "A fair eight-sided die has faces numbered 1 to 8. (a) Name the distribution of the score, and write down the probability that the score is more than 5. (2) (b) The die is rolled 20 times. Find the probability that a score of 8 comes up at least 5 times. (3)",
          steps: [["(a) Discrete uniform distribution.", "B1", "Both words"],
            ["$P(\\text{score} > 5) = \\frac{3}{8}$", "B1", "6, 7 and 8"],
            ["(b) $X \\sim \\mathrm{B}\\left(20, \\frac{1}{8}\\right)$", "B1", "The count is binomial, the score is uniform"],
            ["$1 - P(X \\le 4)$", "M1", "At least 5"],
            ["$= 0.0950$", "A1", "awrt 0.0950"]] }
      ]
    }],
    practice: [
      [1, 4, "$X \\sim \\mathrm{B}(18, 0.35)$.", [], { parts: [
        [1, "Find $P(X = 7)$.", ["B1: 0.179 (awrt)"]],
        [3, "Find $P(X \\ge 9)$, showing how you used $P(X \\le x)$.", ["M1: $1 - P(X \\le 8)$", "A1: $P(X \\le 8) = 0.8609$", "A1: 0.139 (awrt)"]]
      ], arch: "m.binomial-prob" }],
      [1, 3, "The random variable $X$ has $P(X = x) = \\frac{k}{x}$ for $x = 1, 2, 3, 6$. Find the value of $k$.", ["M1: $k + \\frac{k}{2} + \\frac{k}{3} + \\frac{k}{6} = 1$", "A1: $2k = 1$", "A1: $k = \\frac{1}{2}$"], { arch: "m.discrete" }],
      [2, 6, "In a town 30% of households have a dog. A random sample of 25 households is taken.", [], { parts: [
        [1, "State the distribution of the number of households in the sample with a dog.", ["B1: $\\mathrm{B}(25, 0.3)$"]],
        [2, "Find the probability that at least 10 of the households have a dog.", ["M1: $1 - P(X \\le 9)$", "A1: 0.189 (awrt)"]],
        [1, "Find the expected number of households in the sample with a dog.", ["B1: $25 \\times 0.3 = 7.5$"]],
        [2, "A second sample is made up of 25 households in one block of flats. Give two reasons why the same model may not be suitable.", ["B1: the probability may not be 0.3 there, e.g. flats often do not allow dogs", "B1: the households are not chosen at random, or are not independent as they share the same rules"]]
      ], arch: "m.binomial-prob" }],
      [2, 5, "The discrete random variable $X$ takes the values 1, 2, 3 and 6 with probabilities $\\frac{1}{2}$, $\\frac{1}{4}$, $\\frac{1}{6}$ and $\\frac{1}{12}$. Two independent observations of $X$ are made.", [], { parts: [
        [3, "Find the probability that their total is 4.", ["M1: the pairs (1, 3), (3, 1) and (2, 2)", "M1: $2 \\times \\frac{1}{2} \\times \\frac{1}{6} + \\left(\\frac{1}{4}\\right)^2$", "A1: $\\frac{11}{48}$ (or awrt 0.229)"]],
        [2, "The probability that the two observations are equal is $\\frac{25}{72}$. Use this to find the probability that the first is greater than the second.", ["M1: $\\frac{1}{2}\\left(1 - \\frac{25}{72}\\right)$, by symmetry", "A1: $\\frac{47}{144}$ (or awrt 0.326)"]]
      ], arch: "m.discrete" }],
      [2, 5, "A shop sells light bulbs in boxes of 40. Each bulb is broken with probability 0.05, independently.", [], { parts: [
        [2, "Find the probability that a box has no broken bulbs.", ["M1: $0.95^{40}$", "A1: 0.129 (awrt)"]],
        [3, "Eight boxes are opened. Find the probability that exactly 2 of them have no broken bulbs.", ["M1: $Y \\sim \\mathrm{B}(8, 0.1285\\ldots)$", "M1: $\\binom{8}{2}0.1285^2 \\times 0.8715^6$", "A1: 0.203 (awrt)"]]
      ], arch: "m.binomial-prob" }],
      [3, 5, "An airline sells 104 tickets for a flight with 100 seats. Each passenger who has bought a ticket fails to arrive with probability 0.05, independently.", [], { parts: [
        [3, "Find the probability that more passengers arrive than there are seats.", ["B1: the number who do not arrive is $X \\sim \\mathrm{B}(104, 0.05)$", "M1: $P(X \\le 3)$ (or $P(Y \\ge 101)$ with $Y \\sim \\mathrm{B}(104, 0.95)$, which scores all three marks)", "A1: 0.231 (awrt)"]],
        [2, "Many of the tickets were bought by one group travelling to a conference. Explain the effect this could have on the model.", ["B1: the passengers are not independent: the whole group may arrive or fail to arrive together", "B1: so the binomial model may not be suitable, and the probability could be quite different"]]
      ], arch: "m.binomial-prob" }],
      [3, 10, "The random variable $R$ takes the values $3, 6, 9, \\ldots, 3n$ with $P(R = r) = \\frac{r}{k}$, where $k$ is a constant.", [], { parts: [
        [3, "Show that $k = \\frac{3}{2}n(n + 1)$.", ["M1: $\\frac{3 + 6 + 9 + \\ldots + 3n}{k} = 1$", "M1: uses the sum of an arithmetic series, $\\frac{n}{2}(3 + 3n)$", "A1*: $k = \\frac{3}{2}n(n + 1)$ (cso)"]],
        [3, "For $n = 12$, find the exact value of $P(15 \\le R < 27)$.", ["B1: $k = 234$", "M1: $\\frac{15 + 18 + 21 + 24}{234}$", "A1: $\\frac{1}{3}$"]],
        [4, "For $n = 12$, a value $g$ of $R$ is chosen and used to form the equation $x^2 + 24x + 6g = 0$. Find the exact probability that the equation has two distinct real roots.", ["M1: $24^2 - 4 \\times 6g > 0$", "A1: $g < 24$", "M1: $\\frac{3 + 6 + 9 + 12 + 15 + 18 + 21}{234}$", "A1: $\\frac{14}{39}$"]]
      ], arch: "m.discrete" }],
      [3, 8, "$T$ is the number of attempts that a learner needs to pass a driving test.", [], { parts: [
        [2, "Model 1 says that each attempt is passed with probability 0.45, independently. Find $P(T = 4)$.", ["M1: $0.55^3 \\times 0.45$", "A1: 0.0749 (awrt)"]],
        [3, "Model 2 says that the probability of passing is 0.45 at the first attempt and rises by 0.1 at each attempt after that, until adding 0.1 would give more than 1; from then on it is 1. Find $P(T = 4)$ for this model.", ["M1: probabilities of passing 0.45, 0.55, 0.65, 0.75", "M1: $0.55 \\times 0.45 \\times 0.35 \\times 0.75$", "A1: 0.0650 (awrt)"]],
        [2, "State the greatest number of attempts that a learner could need under Model 2, with a reason.", ["M1: the probability of passing is 0.95 at the 6th attempt, and $0.95 + 0.1$ is more than 1", "A1: 7, as the 7th attempt is passed with probability 1"]],
        [1, "State, with a reason, which model is more realistic.", ["B1: Model 2, as learners improve with practice (or Model 1, as the same person may keep making the same mistakes)"]]
      ], arch: "m.discrete" }]
    ]
  };

  /* ================= S4.2 The Normal distribution ================= */
  L["S4.2"] = {
    archetypes: [{
      id: "m.normal",
      rules: ["Write the probability statement, for example $P(M > 170)$, before the number from the calculator.",
        "$\\mathrm{N}(\\mu, \\sigma^2)$: the second number is the variance. Take the square root before you use it.",
        "Inverse Normal needs the area to the LEFT. \"The heaviest 15%\" is an area of 0.85.",
        "Conditional: $P(X > a \\mid X > b) = \\frac{P(X > a)}{P(X > b)}$ when $a > b$.",
        "The curve is symmetrical about $\\mu$ and its points of inflection are at $\\mu \\pm \\sigma$."],
      traps: [{ text: "Using the variance as the standard deviation: $\\mathrm{N}(20, 9)$ has $\\sigma = 3$." },
        { text: "Using the right-hand area in inverse Normal, which gives a value on the wrong side of the mean." },
        { text: "Using a continuity correction for a variable that is already continuous." }],
      variations: [
        { v: "A", t: "Probabilities and an expected number", m: 4,
          q: "The masses, $M$ grams, of apples from an orchard are modelled by $M \\sim \\mathrm{N}(154, 12^2)$. (a) Find $P(M > 170)$. (1) (b) Find the probability that an apple has a mass between 140 grams and 160 grams. (1) (c) A tray holds 80 apples chosen at random. Find the expected number with a mass of more than 170 grams. (2)",
          steps: [["(a) $P(M > 170) = 0.0912$", "B1", "awrt 0.0912", normal(154, 12, [[170, 300]], [[170, "170"]], { xl: "mass (g)" })],
            ["(b) $P(140 < M < 160) = 0.570$", "B1", "awrt 0.570"],
            ["(c) $80 \\times 0.0912$", "M1", "$n$ times their probability"],
            ["$= 7.30$ apples", "A1", "awrt 7.3; an expected number need not be whole"]] },
        { v: "B", t: "Work back from a percentage", m: 4,
          q: "The marks in a music examination are modelled by a Normal distribution with mean 68 and standard deviation 9.5. (a) The best 15% of the candidates are given a distinction. Find the lowest mark for a distinction. (2) (b) Find the range of marks, symmetrical about the mean, that contains the middle 60% of the candidates. (2)",
          steps: [["(a) $P(X < d) = 0.85$", "M1", "Area to the left; or $z = 1.0364$ used"],
            ["$d = 77.8$", "A1", "awrt 77.8"],
            ["(b) $P(X < a) = 0.2$ and $P(X < b) = 0.8$", "M1", "20% in each tail"],
            ["60.0 to 76.0", "A1", "awrt both"]] },
        { v: "C", t: "Conditional probability", m: 4,
          q: "The masses, $M$ grams, of apples are modelled by $M \\sim \\mathrm{N}(154, 12^2)$. An apple is graded \"large\" if its mass is more than 160 grams. (a) Find the probability that a large apple has a mass of more than 170 grams. (3) (b) Two large apples are chosen at random. Find the probability that both have a mass of more than 170 grams. (1)",
          steps: [["(a) $P(M > 170 \\mid M > 160) = \\frac{P(M > 170)}{P(M > 160)}$", "M1", "\"More than 170\" already includes \"more than 160\""],
            ["$= \\frac{0.0912\\ldots}{0.3085\\ldots}$", "M1", "Both probabilities found"],
            ["$= 0.296$", "A1", "awrt 0.296"],
            ["(b) $0.2956^2 = 0.0874$", "B1ft", "Independent choices, their (a) squared"]] },
        { v: "D", t: "Expected profit", m: 6,
          q: "The mass of flour in a bag, $X$ grams, is modelled by $X \\sim \\mathrm{N}(505, 4^2)$. A bag with less than 498 grams is thrown away, at a loss of 25p. A bag with 498 to 513 grams makes a profit of 40p. A bag with more than 513 grams makes a profit of 32p. Find the expected profit from 1000 bags.",
          steps: [["$P(X < 498) = 0.0401$", "B1", "awrt 0.0401"],
            ["$P(X > 513) = 0.0228$", "B1", "awrt 0.0228"],
            ["$P(498 < X < 513) = 1 - 0.0401 - 0.0228 = 0.9372$", "B1ft", "The three add to 1"],
            ["Profit per bag: $0.9372 \\times 40 + 0.0228 \\times 32 - 0.0401 \\times 25$", "M1", "Each probability times its profit; the loss is subtracted"],
            ["$= 37.2$p", "A1", "awrt 37.2"],
            ["For 1000 bags: £372", "A1", "awrt 372"]] },
        { v: "E", t: "Read the curve", m: 4,
          q: "The curve shows the distribution of $Y \\sim \\mathrm{N}(\\mu, \\sigma^2)$. Its points of inflection are at $y = 17$ and $y = 23$. (a) Write down the values of $\\mu$ and $\\sigma$. (2) (b) Without using a calculator, estimate the percentage of values between 14 and 26. (1) (c) State, with a reason, whether a value of 31 would be unusual. (1)",
          fig: normal(20, 3, [], [[17, "17"], [23, "23"]], { xl: "y", xt: [17, 23], cap: "The marked lines pass through the points of inflection." }),
          steps: [["(a) $\\mu = 20$, halfway between them", "B1", "The line of symmetry"],
            ["$\\sigma = 3$", "B1", "Points of inflection are at $\\mu \\pm \\sigma$"],
            ["(b) 14 and 26 are $\\mu \\pm 2\\sigma$, so about 95%", "B1", "The two-standard-deviation rule"],
            ["(c) Yes: it is $\\frac{11}{3} = 3.67$ standard deviations above the mean, and nearly all values are within 3.", "B1", "Compared with $\\mu + 3\\sigma = 29$"]] }
      ]
    }, {
      id: "m.normal-parameters", title: "Find $\\mu$, $\\sigma$ or both from percentages", match: "standard deviation|show sd|mu and sigma",
      rules: ["Turn each percentage into a $z$ value to 4 decimal places, negative if the value is below the mean.",
        "Write $\\frac{x - \\mu}{\\sigma} = z$, or $x = \\mu + z\\sigma$, for each fact.",
        "Two unknowns need two equations: subtract them to remove $\\mu$.",
        "Check: is $\\mu$ on the correct side of each value, and is $\\sigma$ positive?"],
      traps: [{ text: "Setting the standardised value equal to the probability instead of to $z$." },
        { text: "Losing the minus sign of $z$ for a value below the mean: it makes $\\sigma$ negative." }],
      variations: [
        { v: "A", t: "One unknown: show the standard deviation", m: 5,
          q: "A machine fills bottles with water. The volume, $V$ ml, is Normally distributed with mean 750. It is found that 4% of the bottles contain less than 740 ml. (a) Show that the standard deviation is 5.71 ml to 3 significant figures. (3) (b) Find the probability that a bottle contains between 745 ml and 762 ml. (2)",
          steps: [["(a) $P(V < 740) = 0.04 \\Rightarrow z = -1.7507$", "B1", "awrt $-1.7507$, sign needed"],
            ["$\\frac{740 - 750}{\\sigma} = -1.7507$", "M1", "Standardises and sets equal to a $z$ value"],
            ["$\\sigma = \\frac{10}{1.7507} = 5.712\\ldots = 5.71$ (3 s.f.)", "A1*", "More figures seen before rounding"],
            ["(b) $P(745 < V < 762)$ with $\\sigma = 5.71$", "M1", "A probability statement with both limits"],
            ["$= 0.792$", "A1", "awrt 0.792 (0.791 from the unrounded $\\sigma$)"]] },
        { v: "B", t: "Two unknowns, two percentages", m: 7,
          q: "The times, $T$ minutes, that students take to finish a task are modelled by $T \\sim \\mathrm{N}(\\mu, \\sigma^2)$. 10% of the students take less than 42 minutes and 25% take more than 60 minutes. (a) Find the value of $\\mu$ and the value of $\\sigma$, showing your working clearly. (6) (b) Find the probability that a student takes more than 65 minutes. (1)",
          steps: [["(a) $z = -1.2816$ for the lowest 10%", "B1", "awrt $-1.2816$"],
            ["$z = 0.6745$ for the highest 25%", "B1", "awrt 0.6745"],
            ["$42 = \\mu - 1.2816\\sigma$ and $60 = \\mu + 0.6745\\sigma$", "M1", "At least one equation with a $z$ value"],
            ["Subtract: $18 = 1.9561\\sigma$", "M1", "Removes one unknown"],
            ["$\\sigma = 9.20$", "A1", "awrt 9.2"],
            ["$\\mu = 42 + 1.2816 \\times 9.202 = 53.8$", "A1", "awrt 53.8"],
            ["(b) $P(T > 65) = 0.112$", "B1", "awrt 0.11"]] },
        { v: "C", t: "Set the mean of a machine", m: 4,
          q: "A machine cuts ribbon. The length, $L$ cm, is Normally distributed with standard deviation 0.8 and a mean, $\\mu$, that can be set. The company wants no more than 2% of the pieces to be shorter than 25 cm. (a) Find the least value of $\\mu$ that should be used. (3) (b) Give a reason why the company would not want to set $\\mu$ much higher than this. (1)",
          steps: [["(a) $z = -2.0537$", "B1", "awrt $-2.0537$"],
            ["$\\frac{25 - \\mu}{0.8} = -2.0537$", "M1", "Standardises with $\\mu$ unknown"],
            ["$\\mu = 26.6$ cm", "A1", "awrt 26.6 (26.64); 26.7, rounded up to stay within 2%, also scores"],
            ["(b) The pieces would be longer than they need to be, so ribbon (and money) would be wasted.", "B1", "In context"]] }
      ]
    }, {
      id: "m.normal-approximation", title: "The Normal approximation to a binomial", match: "normal approximation",
      rules: ["Use it when $n$ is large and $p$ is close to 0.5: $\\mathrm{B}(n, p) \\approx \\mathrm{N}(np, np(1 - p))$.",
        "$np(1 - p)$ is the variance: square-root it before you standardise.",
        "Continuity correction: write the whole numbers you want, then go half a unit beyond them. $X > 195$ means 196 and above, so use 195.5.",
        "To find $n$, put $x = \\sqrt{n}$ to get a quadratic, and reject the negative root."],
      traps: [{ text: "Leaving out the continuity correction, or moving it the wrong way: $X \\ge 60$ starts at 59.5." },
        { text: "Using 1 instead of 0.5: 196 for \"more than 195\" is not a continuity correction." }],
      variations: [
        { v: "A", t: "A tail with a continuity correction", m: 5,
          q: "In a large city 45% of adults cycle at least once a week. A random sample of 400 adults is taken. (a) Give two reasons why a Normal approximation may be used for the number who cycle at least once a week. (1) (b) Use a Normal approximation to find the probability that more than 195 of them do so. (4)",
          steps: [["(a) $n = 400$ is large and $p = 0.45$ is close to 0.5.", "B1", "Both"],
            ["(b) $np = 180$ and $np(1 - p) = 99$, so $Y \\sim \\mathrm{N}(180, 99)$", "B1", "Mean and variance"],
            ["$P(X > 195) \\approx P(Y > 195.5)$", "M1", "Continuity correction: 194.5 or 195.5 seen"],
            ["$P\\left(Z > \\frac{195.5 - 180}{\\sqrt{99}}\\right)$", "M1", "Uses $\\sqrt{99}$, not 99; may be implied by the answer"],
            ["$= 0.0596$", "A1", "awrt 0.0596"]] },
        { v: "B", t: "One value and a range", m: 6,
          q: "$X \\sim \\mathrm{B}(400, 0.45)$. Use a Normal approximation to estimate (a) $P(170 \\le X \\le 190)$, (4) (b) $P(X = 180)$. (2)",
          steps: [["(a) $Y \\sim \\mathrm{N}(180, 99)$", "B1", "Mean and variance"],
            ["$P(169.5 < Y < 190.5)$", "M1", "At least one end corrected"],
            ["Both ends correct.", "A1", "Half a unit outside 170 and 190"],
            ["$= 0.709$", "A1", "awrt 0.709"],
            ["(b) $P(179.5 < Y < 180.5)$", "M1", "One whole number becomes an interval of width 1"],
            ["$= 0.0401$", "A1", "awrt 0.040"]] },
        { v: "C", t: "Find the sample size", m: 7,
          q: "40% of the customers of a website are from overseas. In a random sample of $n$ customers, the probability that more than 260 are from overseas, found using a Normal approximation, is 0.0438 to 4 decimal places. Find the value of $n$.",
          steps: [["$Y \\sim \\mathrm{N}(0.4n, 0.24n)$", "B1", "Mean and variance in terms of $n$"],
            ["$P(X > 260) \\approx P(Y > 260.5)$", "M1", "Continuity correction"],
            ["$z = 1.7082$", "B1", "awrt 1.71, from $1 - 0.0438 = 0.9562$"],
            ["$\\frac{260.5 - 0.4n}{\\sqrt{0.24n}} = 1.7082$", "M1", "Standardises and sets equal to $z$"],
            ["With $x = \\sqrt{n}$: $0.4x^2 + 0.8368x - 260.5 = 0$", "A1", "A correct quadratic in $\\sqrt{n}$, coefficients to 3 s.f."],
            ["$x = 24.49\\ldots$ (the other root is negative)", "M1", "Solves"],
            ["$n = 600$", "A1", "cao, a whole number"]] }
      ]
    }],
    practice: [
      [1, 3, "The time, $T$ minutes, that a barber takes for a haircut is modelled by $T \\sim \\mathrm{N}(38, 25)$.", [], { parts: [
        [1, "Find $P(T > 45)$.", ["B1: 0.0808 (awrt), using $\\sigma = 5$"]],
        [1, "Find $P(30 < T < 40)$.", ["B1: 0.601 (awrt)"]],
        [1, "Find the time that is exceeded by 5% of haircuts.", ["B1: 46.2 minutes (awrt)"]]
      ], arch: "m.normal" }],
      [1, 2, "$X \\sim \\mathrm{N}(50, \\sigma^2)$ and $P(X < 43) = 0.2$. Write down $P(43 < X < 57)$ and $P(X > 57 \\mid X > 50)$.", ["B1: 0.6", "B1: $\\frac{0.2}{0.5} = 0.4$"], { arch: "m.normal" }],
      [2, 6, "The distance, $D$ thousand km, that a type of tyre can be driven before it is worn out is modelled by $D \\sim \\mathrm{N}(36, 5^2)$. The distances for different tyres are independent.", [], { parts: [
        [3, "Two new tyres are fitted to a trailer. Find the probability that at least one of them is worn out before 30 thousand km.", ["M1: $P(D < 30) = 0.1150\\ldots$", "M1: $1 - (1 - 0.1150\\ldots)^2$ (or $2 \\times 0.1150\\ldots \\times 0.8849\\ldots + 0.1150\\ldots^2$)", "A1: 0.217 (awrt)"]],
        [3, "Another tyre has already been driven 32 thousand km and is not worn out. Find the probability that it can be driven at least 8 thousand km more.", ["M1: $P(D > 40 \\mid D > 32)$", "M1: $\\frac{0.2118\\ldots}{0.7881\\ldots}$", "A1: 0.269 (awrt)"]]
      ], arch: "m.normal" }],
      [2, 6, "The daily distance, in km, that a delivery driver travels is Normally distributed with mean $\\mu$ and standard deviation $\\sigma$. On 20% of days he travels less than 71 km, and on 5% of days he travels more than 96 km. Find $\\mu$ and $\\sigma$, showing your working clearly.", ["B1: $z = -0.8416$", "B1: $z = 1.6449$", "M1: $71 = \\mu - 0.8416\\sigma$ and $96 = \\mu + 1.6449\\sigma$", "M1: eliminates $\\mu$: $25 = 2.4865\\sigma$", "A1: $\\sigma = 10.1$ (awrt)", "A1: $\\mu = 79.5$ (awrt)"], { arch: "m.normal-parameters" }],
      [2, 5, "A seed company says that 40% of its tulips are red. A gardener buys 150 tulip bulbs chosen at random.", [], { parts: [
        [1, "Write down the exact distribution of the number of red tulips.", ["B1: $\\mathrm{B}(150, 0.4)$"]],
        [4, "Use a Normal approximation to find the probability that fewer than 50 of the tulips are red.", ["B1: $\\mathrm{N}(60, 36)$", "M1: $P(Y < 49.5)$", "M1: $P\\left(Z < \\frac{49.5 - 60}{6}\\right)$", "A1: 0.0401 (awrt)"]]
      ], arch: "m.normal-approximation" }],
      [2, 4, "The error, $E$ mm, in the length of a machine part is Normally distributed with mean 0. For 80% of the parts the error is between $-3$ and 3. Find the standard deviation of $E$.", ["M1: $P(E < 3) = 0.9$ by symmetry", "B1: $z = 1.2816$", "M1: $\\frac{3}{\\sigma} = 1.2816$", "A1: 2.34 mm (awrt)"], { arch: "m.normal-parameters" }],
      [3, 7, "The number of minutes, $W$, that a caller waits is modelled by $W \\sim \\mathrm{N}(6, 4^2)$.", [], { parts: [
        [2, "Find $P(W < 0)$, and explain what this shows about the model.", ["B1: 0.0668 (awrt)", "B1: a waiting time cannot be negative, so the model is not suitable for short waits"]],
        [3, "A refined model uses the same distribution but includes only values $W > 0$. Use it to find the probability that a caller waits for more than 10 minutes.", ["M1: $P(W > 10 \\mid W > 0)$", "M1: $\\frac{0.1587}{0.9332}$", "A1: 0.170 (awrt)"]],
        [2, "Find the median waiting time for the refined model.", ["M1: $P(W > m) = 0.5 \\times 0.9332$, so $P(W < m) = 0.5334$", "A1: 6.34 minutes (awrt 6.3)"]]
      ], arch: "m.normal" }],
      [3, 8, "The heights of the women in a rowing club are modelled by a Normal distribution with mean 168 cm and standard deviation $\\sigma$ cm. 28.4% of the women are taller than 172 cm.", [], { parts: [
        [3, "Show that $\\sigma = 7.0$ to 2 significant figures.", ["B1: $z = 0.571$ (awrt)", "M1: $\\frac{172 - 168}{\\sigma} = 0.571$", "A1*: $\\sigma = 7.005\\ldots = 7.0$ (2 s.f.)"]],
        [5, "Of the members of the club, 55% are women. A random sample of 220 members is taken. Use a Normal approximation to find the probability that at least 130 of them are women.", ["B1: mean $220 \\times 0.55 = 121$", "B1: variance $121 \\times 0.45 = 54.45$", "M1: $P(Y > 129.5)$", "M1: $P\\left(Z > \\frac{129.5 - 121}{\\sqrt{54.45}}\\right)$", "A1: 0.125 (awrt)"]]
      ], arch: "m.normal-parameters" }]
    ]
  };

  /* ================= S4.3 Choosing a distribution ================= */
  L["S4.3"] = {
    archetypes: [{
      id: "m.choose-distribution", title: "Choose a model, or say why one does not fit", match: "suitab|appropriate|is normal",
      rules: ["Count or measure? A count of successes in $n$ trials: binomial. A continuous measurement: Normal. Equally likely values: discrete uniform.",
        "State the model with its parameters, then the reason in context.",
        "Against a binomial: pick the condition that really fails, usually independence or constant probability.",
        "Against a Normal: skew, two peaks, or a clear probability of impossible values such as negative times.",
        "For a Normal approximation to a binomial, $n$ must be large AND $p$ close to 0.5."],
      traps: [{ text: "Suggesting a Normal distribution for a count such as the number of oktas or the score on a die." },
        { text: "Writing the conditions as a list with no context: \"independent, constant $p$\"." }],
      variations: [
        { v: "A", t: "Match three situations", m: 6,
          q: "Suggest a suitable distribution for each variable, with its parameters where you can, and give a reason. (a) The number of left-handed people in a random sample of 30, when 11% of people are left-handed. (2) (b) The last digit of a number chosen at random from 1 to 1000. (2) (c) The mass of an adult badger, when the mean is 10.4 kg and the standard deviation is 1.3 kg. (2)",
          steps: [["(a) $\\mathrm{B}(30, 0.11)$", "B1", "Both parameters"],
            ["Each of the 30 people is left-handed or not, independently, with the same probability.", "B1", "Conditions in context"],
            ["(b) Discrete uniform on 0, 1, …, 9, each with probability $\\frac{1}{10}$", "B1", "Name and values"],
            ["Each last digit comes up exactly 100 times from 1 to 1000, so all are equally likely.", "B1", "The reason"],
            ["(c) $\\mathrm{N}(10.4, 1.3^2)$", "B1", "Variance $1.69$ also accepted"],
            ["Mass is continuous, and is likely to be symmetrical about the mean with few very light or very heavy animals.", "B1", "Continuous and symmetrical"]] },
        { v: "B", t: "Use the mean and standard deviation as evidence", m: 4,
          q: "The times, $T$ minutes, that 60 cars wait at a barrier have mean 6.2 and standard deviation 5.9. The median is 3.8 minutes. Raj models the times by $T \\sim \\mathrm{N}(6.2, 5.9^2)$. (a) Find $P(T < 0)$ for Raj's model. (1) (b) Give two reasons why the model is not suitable. (2) (c) Describe the shape of distribution that would be more suitable. (1)",
          steps: [["(a) $0.147$", "B1", "awrt 0.147"],
            ["(b) About 15% of the times would be negative, which is impossible.", "B1", "Uses (a)"],
            ["The mean is much greater than the median, so the times are not symmetrical, as a Normal model requires.", "B1", "Compares the averages"],
            ["(c) Positively skewed, starting at 0, with a long tail of long waits.", "B1", "Skew with its direction"]] },
        { v: "C", t: "When may you approximate?", m: 5,
          q: "$X \\sim \\mathrm{B}(100, p)$. (a) When $p = 0.02$, find $P(X = 0)$ exactly, and find the value given by a Normal approximation with a continuity correction. (3) (b) Explain why the approximation is poor here, but is very good when $p = 0.5$. (2)",
          steps: [["(a) $0.98^{100} = 0.133$", "B1", "awrt 0.133"],
            ["$\\mathrm{N}(2, 1.96)$ and $P(Y < 0.5)$", "M1", "Mean, variance and correction ($-0.5 < Y < 0.5$ also scores)"],
            ["$= 0.142$", "A1", "awrt 0.142 (awrt 0.105 from the interval)"],
            ["(b) With $p = 0.02$ the binomial is strongly skewed: most values are 0 to 4, right against the end of the scale.", "B1", "$p$ is not close to 0.5"],
            ["With $p = 0.5$ it is symmetrical about 50, like a Normal curve.", "B1", "Symmetry is the point"]] },
        { v: "D", t: "Improve a model", m: 4,
          q: "On weekdays 30% of a doctor's patients miss their appointments; on Saturdays 10% do. There are 20 appointments on each day from Monday to Saturday. A student models the number missed in the week by $\\mathrm{B}(120, 0.27)$. (a) Show how the student may have found 0.27. (1) (b) Explain why this binomial model is not strictly correct. (1) (c) Suggest a better way to model the number missed in the week. (2)",
          steps: [["(a) $\\frac{5 \\times 0.3 + 1 \\times 0.1}{6} = 0.267 \\approx 0.27$", "B1", "The mean over the six days"],
            ["(b) The probability of missing an appointment is not constant: it is lower on Saturdays.", "B1", "The condition that fails"],
            ["(c) Use $\\mathrm{B}(100, 0.3)$ for the weekdays", "B1", "Trials with the same probability kept together"],
            ["and $\\mathrm{B}(20, 0.1)$ for Saturday, and add the two numbers.", "B1", "Two separate models"]] }
      ]
    }, {
      id: "m.model-in-stages", title: "A Normal probability inside a binomial", match: "expected number|keeps working|normal approximation to find",
      rules: ["Stage 1: use the Normal distribution to find the probability that ONE item is a success. Keep all its figures.",
        "Stage 2: count the successes among $n$ items with $\\mathrm{B}(n, \\text{that probability})$.",
        "Stage 3, if $n$ is large and the probability is near 0.5: approximate the count by a new Normal distribution, with a continuity correction.",
        "Name each variable with its own letter. The measurement and the count are different variables."],
      traps: [{ text: "Using the mean and standard deviation of the measurement in the approximation to the count." },
        { text: "Putting a continuity correction into the first, continuous, stage." }],
      variations: [
        { v: "A", t: "Two stages", m: 5,
          q: "The masses of the fish in a lake are modelled by a Normal distribution with mean 1.8 kg and standard deviation 0.35 kg. A fish may be kept only if its mass is more than 2 kg. An angler catches 15 fish. Find the probability that she may keep at least 6 of them.",
          steps: [["$P(M > 2) = 0.2838\\ldots$", "B1", "awrt 0.284"],
            ["$X$, the number she may keep, has $X \\sim \\mathrm{B}(15, 0.2838\\ldots)$", "M1", "A new letter for the count"],
            ["$P(X \\ge 6) = 1 - P(X \\le 5)$", "M1", "Complement of 5 or fewer"],
            ["$= 1 - 0.7675\\ldots$", "A1", "The cumulative probability"],
            ["$= 0.232$", "A1", "awrt 0.232"]] },
        { v: "B", t: "Three stages", m: 8,
          q: "The breaking load of a type of cable is modelled by a Normal distribution with mean 82 kN and standard deviation 6 kN. A cable passes a test if its breaking load is more than 80 kN. (a) Find the probability that a cable passes. (1) (b) Six cables are tested. Find the probability that at least 5 pass. (2) (c) Use a suitable approximation to find the probability that more than 85 cables out of 120 pass. (5)",
          steps: [["(a) $0.631$", "B1", "awrt 0.631"],
            ["(b) $X \\sim \\mathrm{B}(6, 0.6305\\ldots)$, $1 - P(X \\le 4)$", "M1", "Model and complement"],
            ["$= 0.284$", "A1", "awrt 0.284"],
            ["(c) Mean $120 \\times 0.6305\\ldots = 75.7$", "B1", "awrt 75.7"],
            ["Variance $75.67 \\times 0.3694\\ldots = 28.0$", "B1", "awrt 28.0"],
            ["$P(Y > 85.5)$", "M1", "Continuity correction"],
            ["$P\\left(Z > \\frac{85.5 - 75.67}{\\sqrt{27.95}}\\right)$", "M1", "Standardises with the count's standard deviation"],
            ["$= 0.0315$", "A1", "awrt 0.031 or 0.032"]] },
        { v: "C", t: "Backwards: from the group to one item", m: 5,
          q: "A sign has 5 lamps and works only while all of them are working. The lifetimes of the lamps are independent and Normally distributed with mean 1000 hours and standard deviation 60 hours. Find, to 3 significant figures, the time for which the sign has a probability of 0.6 of working.",
          steps: [["$P(\\text{one lamp lasts } t)^5 = 0.6$", "M1", "All five must last"],
            ["$P(L > t) = 0.6^{\\frac{1}{5}} = 0.9029$", "A1", "awrt 0.903"],
            ["$P(L < t) = 0.0971$, so $z = -1.298$", "M1", "Left-hand area for inverse Normal"],
            ["$t = 1000 - 1.298 \\times 60$", "M1", "Standardising reversed"],
            ["$= 922$ hours", "A1", "awrt 922"]] }
      ]
    }],
    practice: [
      [1, 2, "State, with a reason, whether a binomial distribution is suitable for the number of cards that must be turned over from a shuffled pack until the first ace appears.", ["B1: it is not suitable", "B1: the number of trials is not fixed (or the probability changes, as the cards are not replaced)"], { arch: "m.choose-distribution" }],
      [1, 3, "The heights of the pupils in a primary school, aged 4 to 11, are measured. A teacher suggests a Normal model.", [], { parts: [
        [1, "Give a reason why a Normal distribution might seem suitable.", ["B1: height is a continuous variable"]],
        [2, "Explain why it may not be suitable for the whole school, and suggest a better way to use it.", ["B1: the pupils' ages differ, so the heights are a mixture of groups with different means and may not form one symmetrical peak", "B1: use a separate Normal model for each year group"]]
      ], arch: "m.choose-distribution" }],
      [2, 5, "The mass, $M$ grams, of a packet of crisps is modelled by $M \\sim \\mathrm{N}(48, 2.5^2)$. A packet with a mass of less than 45 grams is underweight.", [], { parts: [
        [1, "Find the probability that a packet is underweight.", ["B1: 0.115 (awrt)"]],
        [3, "Find the probability that a box of 24 packets contains at least 2 that are underweight.", ["M1: $X \\sim \\mathrm{B}(24, 0.1150\\ldots)$", "M1: $1 - P(X \\le 1)$", "A1: 0.781 (awrt)"]],
        [1, "State an assumption that you have made about the packets in a box.", ["B1: their masses are independent of each other"]]
      ], arch: "m.model-in-stages" }],
      [2, 4, "It is suggested that the number of rainy days in a week at Camborne can be modelled by $\\mathrm{B}(7, 0.5)$, and that the number in the 184 days from May to October can then be found from a Normal approximation.", [], { parts: [
        [2, "State the approximating distribution for the 184 days, and why such an approximation could be used.", ["B1: $\\mathrm{N}(92, 46)$", "B1: 184 is large and $p = 0.5$"]],
        [2, "Give two reasons, in context, why the binomial model may not be suitable.", ["B1: rainy days come in spells, so the days are not independent", "B1: the probability of rain is not constant from May to October (e.g. it is higher in the autumn)"]]
      ], arch: "m.choose-distribution" }],
      [2, 5, "The daily number of visitors to a website has median $m$. Assume that the numbers on different days are independent, and that on each day the probability of more than $m$ visitors is 0.5. Use a suitable approximation to find the probability that there are more than $m$ visitors on at least 55 of the next 90 days.", ["B1: $\\mathrm{B}(90, 0.5)$, approximated by $\\mathrm{N}(45, 22.5)$", "B1: justified: $n$ is large and $p = 0.5$", "M1: $P(Y > 54.5)$", "M1: $P\\left(Z > \\frac{54.5 - 45}{\\sqrt{22.5}}\\right)$", "A1: 0.0226 (awrt)"], { arch: "m.model-in-stages" }],
      [3, 8, "The time, $T$ minutes, of Olu's journey to work is modelled by $T \\sim \\mathrm{N}(26, 5^2)$. He allows 30 minutes.", [], { parts: [
        [4, "Find the probability that he is late on more than 2 of his next 10 journeys.", ["B1: $P(T > 30) = 0.2119$ (awrt 0.212)", "M1: $X \\sim \\mathrm{B}(10, 0.2119)$", "M1: $1 - P(X \\le 2)$", "A1: 0.358 (awrt)"]],
        [3, "Find, to the nearest minute, how long he should allow so that the probability of being late at least once in 5 journeys is 0.1.", ["M1: $1 - (1 - p)^5 = 0.1$", "A1: $1 - p = 0.9791$", "A1: $26 + 2.037 \\times 5 = 36$ minutes"]],
        [1, "Give a reason why the binomial model may not be suitable for 5 journeys in one week.", ["B1: the journeys may not be independent, e.g. roadworks could delay him every day that week"]]
      ], arch: "m.model-in-stages" }],
      [3, 7, "A histogram of the ages of 500 people at a concert has two peaks, near 19 and near 52, with few people aged between 30 and 40. The mean age is 36.1 and the standard deviation is 17.2. A promoter uses the model $\\mathrm{N}(36.1, 17.2^2)$ to estimate the number of people aged between 30 and 40.", [], { parts: [
        [3, "Find the promoter's estimate.", ["M1: $P(30 < A < 40)$", "A1: 0.228 (awrt)", "A1: 114 people (accept 113 to 115)"]],
        [2, "Explain whether this estimate is likely to be too high or too low.", ["B1: too high", "B1: the Normal model has its greatest density near the mean of 36, where in fact there are few people"]],
        [2, "Suggest a better model.", ["B1: treat the audience as two groups, one with a mean near 19 and one with a mean near 52", "B1: use a separate Normal distribution, with a smaller standard deviation, for each"]]
      ], arch: "m.choose-distribution" }]
    ]
  };

  /* ================= S5.1 The language of tests; correlation tests ================= */
  L["S5.1"] = {
    archetypes: [{
      id: "m.pmcc-test",
      rules: ["Hypotheses in $\\rho$, the population correlation: $H_0: \\rho = 0$ and $H_1: \\rho > 0$, $< 0$ or $\\ne 0$.",
        "Read the critical value from the table: the row is the number of PAIRS, the column the one-tail level. A two-tailed 5% test uses the 2.5% column.",
        "Compare sizes: reject $H_0$ when $|r|$ is greater than the critical value and $r$ has the right sign. Given a $p$-value instead, reject $H_0$ when it is less than the level.",
        "Conclude in context: \"there is evidence of a positive correlation between … and …\"."],
      traps: [{ text: "Writing the hypotheses with $r$. The test is about the population, $\\rho$." },
        { text: "Halving the level for a one-tailed test, or forgetting to halve it for a two-tailed one." },
        { text: "Concluding that one variable causes the other." }],
      variations: [
        { v: "A", t: "One-tailed, significant", m: 3,
          q: "For a random sample of 12 allotments, the PMCC between the mass of compost used and the mass of beans picked is 0.538. The critical value for a one-tailed 5% test with $n = 12$ is 0.4973. Test, at the 5% level, whether there is a positive correlation between the two masses. State your hypotheses clearly.",
          steps: [["$H_0: \\rho = 0$, $H_1: \\rho > 0$", "B1", "\"Positive\" is one-tailed"],
            ["$0.538 > 0.4973$, so reject $H_0$ (the result is significant).", "M1", "Compares $r$ with the critical value"],
            ["There is evidence of a positive correlation between the mass of compost and the mass of beans.", "A1", "In context"]] },
        { v: "B", t: "Two-tailed, choose the value from a table", m: 4,
          q: "For 18 randomly chosen towns, the PMCC between the number of cinemas per 10 000 people and the number of gyms per 10 000 people is $-0.441$. The table gives critical values for $n = 18$.\n\n| One-tail level | 10% | 5% | 2.5% | 1% |\n|---|---|---|---|---|\n| Critical value | 0.3170 | 0.4000 | 0.4683 | 0.5425 |\n\nTest, at the 5% level, whether there is a correlation between the two variables.",
          steps: [["$H_0: \\rho = 0$, $H_1: \\rho \\ne 0$", "B1", "No direction is given"],
            ["Critical values $\\pm 0.4683$", "B1", "2.5% in each tail"],
            ["$-0.441 > -0.4683$, so do not reject $H_0$.", "M1", "$|r| = 0.441$ is less than 0.4683"],
            ["There is insufficient evidence of a correlation between the numbers of cinemas and gyms per 10 000 people.", "A1", "\"Insufficient evidence\", not \"there is none\""]],
          trap: "With the 5% column (0.4000) you would reject $H_0$ wrongly." },
        { v: "C", t: "A test on logarithms", m: 6,
          q: "A scientist records the length, $x$ cm, and the mass, $y$ g, of 10 randomly chosen fish. The PMCC between $\\log_{10} x$ and $\\log_{10} y$ is 0.981. The critical value for a one-tailed 1% test with $n = 10$ is 0.7155. (a) Test, at the 1% level, whether there is a positive correlation between $\\log_{10} x$ and $\\log_{10} y$. (3) (b) The regression line of $\\log_{10} y$ on $\\log_{10} x$ is $\\log_{10} y = 2.9\\log_{10} x - 1.7$. Write $y$ in the form $ax^n$. (2) (c) Explain how the test in (a) supports this form. (1)",
          steps: [["(a) $H_0: \\rho = 0$, $H_1: \\rho > 0$", "B1", "$\\rho$ is the correlation of the logs"],
            ["$0.981 > 0.7155$, so reject $H_0$.", "M1", "Comparison"],
            ["There is evidence of a positive correlation between $\\log_{10} x$ and $\\log_{10} y$.", "A1", "Names the variables that were tested"],
            ["(b) $y = 10^{-1.7} \\times x^{2.9}$", "M1", "Undoes the logs"],
            ["$y = 0.0200x^{2.9}$", "A1", "awrt 0.0200"],
            ["(c) $y = ax^n$ gives a straight line when $\\log y$ is plotted against $\\log x$, and $r$ is very close to 1.", "B1", "Linear in the logs"]] },
        { v: "D", t: "At which levels is it significant?", m: 4,
          q: "For a sample of 15 pairs, $r = 0.497$. The one-tail critical values for $n = 15$ are 0.3507 (10%), 0.4409 (5%), 0.5140 (2.5%) and 0.5923 (1%). (a) State the levels in this list at which a one-tailed test for positive correlation would be significant. (2) (b) State, with a reason, the result of a two-tailed test at the 5% level. (2)",
          steps: [["(a) $0.497 > 0.4409$ but $0.497 < 0.5140$", "M1", "Finds where $r$ falls"],
            ["Significant at 10% and 5%, but not at 2.5% or 1%.", "A1", "All four"],
            ["(b) A two-tailed 5% test uses the 2.5% column, 0.5140.", "M1", "Half in each tail"],
            ["$0.497 < 0.5140$, so there is insufficient evidence of a correlation.", "A1", "The same data, a different alternative"]] }
      ]
    }, {
      id: "m.critical-region",
      rules: ["Write the distribution under $H_0$: $X \\sim \\mathrm{B}(n, p_0)$.",
        "Find the boundary by showing TWO probabilities: the last one inside the limit and the first one outside.",
        "Upper tail: $P(X \\ge c) = 1 - P(X \\le c - 1)$.",
        "Two-tailed: a region at each end, each with at most half of the level (or as close as possible to it, if the question says so).",
        "Actual significance level = the total probability of the critical region under $H_0$. The rest of the values are the acceptance region."],
      traps: [{ text: "Writing the critical region as a probability, $P(X \\ge 12)$. It is a set of values: $X \\ge 12$." },
        { text: "Taking the first value whose probability is above the limit because it is \"nearer\". Check which of the two the question asks for." }],
      variations: [
        { v: "A", t: "Upper tail", m: 5,
          q: "A test of $H_0: p = 0.2$ against $H_1: p > 0.2$ uses a random sample of 35 and a 5% level of significance. $X$ is the number of successes. (a) Find the critical region. (3) (b) State the actual significance level. (1) (c) The sample has 11 successes. State the conclusion of the test. (1)",
          steps: [["(a) $X \\sim \\mathrm{B}(35, 0.2)$ under $H_0$", "M1", "The model"],
            ["$P(X \\ge 11) = 0.0747$ and $P(X \\ge 12) = 0.0344$", "A1", "Both sides of 0.05"],
            ["Critical region: $X \\ge 12$", "A1", "A set of values"],
            ["(b) $0.0344$, or 3.44%", "B1", "awrt 0.0344"],
            ["(c) 11 is not in the critical region, so there is insufficient evidence that $p$ is greater than 0.2.", "B1ft", "Their region"]] },
        { v: "B", t: "Two tails", m: 6,
          q: "A test of $H_0: p = 0.3$ against $H_1: p \\ne 0.3$ uses a random sample of 40. (a) Find the critical region at the 5% level, with no more than 2.5% in each tail. (5) (b) Find the actual significance level. (1)",
          steps: [["(a) $X \\sim \\mathrm{B}(40, 0.3)$", "M1", "The model under $H_0$"],
            ["$P(X \\le 6) = 0.0238$ and $P(X \\le 7) = 0.0553$", "M1", "Lower tail compared with 0.025"],
            ["$X \\le 6$", "A1", "Lower region"],
            ["$P(X \\ge 18) = 0.0320$ and $P(X \\ge 19) = 0.0148$", "M1", "Upper tail compared with 0.025"],
            ["$X \\ge 19$, so the critical region is $X \\le 6$ or $X \\ge 19$", "A1", "Both parts"],
            ["(b) $P(X \\le 6) + P(X \\ge 19) = 0.0385$", "B1", "awrt 0.0385 (0.0386 from rounded values)"]] },
        { v: "C", t: "Lower tail in context", m: 6,
          q: "In the past 16% of the visitors to a museum have joined a guided tour. The museum raises the price of the tour. A random sample of 50 visitors is taken to test whether the proportion has fallen. (a) Write down the hypotheses. (1) (b) Using a 5% level, find the critical region. (3) (c) Four of the 50 join a tour. Comment on this result. (2)",
          steps: [["(a) $H_0: p = 0.16$, $H_1: p < 0.16$", "B1", "\"Fallen\""],
            ["(b) $X \\sim \\mathrm{B}(50, 0.16)$", "M1", "The model under $H_0$"],
            ["$P(X \\le 3) = 0.0312$ and $P(X \\le 4) = 0.0808$", "A1", "Both sides of 0.05"],
            ["$X \\le 3$", "A1", "cao"],
            ["(c) 4 is not in the critical region.", "M1", "Compares"],
            ["There is insufficient evidence that the proportion of visitors who join a tour has fallen.", "A1", "In context"]] },
        { v: "D", t: "When one tail is empty", m: 5,
          q: "A test of $H_0: p = 0.08$ against $H_1: p \\ne 0.08$ uses a random sample of 25 and a 5% level, with no more than 2.5% in each tail. (a) Show that there is no critical region in the lower tail. (2) (b) Find the critical region. (2) (c) Suggest how the test could be changed so that it could detect a decrease. (1)",
          steps: [["(a) $P(X = 0) = 0.92^{25} = 0.124$", "M1", "The smallest possible lower tail"],
            ["$0.124 > 0.025$, so even 0 successes is not significant.", "A1", "Reason complete"],
            ["(b) $P(X \\ge 5) = 0.0451$ and $P(X \\ge 6) = 0.0123$", "M1", "Upper tail compared with 0.025"],
            ["$X \\ge 6$", "A1", "cao"],
            ["(c) Take a larger sample.", "B1", "$0.92^n$ becomes smaller as $n$ increases"]] }
      ]
    }, {
      id: "m.test-language", title: "Explain the terms and find the errors in a test", match: "explain|critici|errors|p-value",
      rules: ["$H_0$ is the value assumed true; $H_1$ says what you suspect. Both are about a population parameter: $p$, $\\mu$ or $\\rho$.",
        "Significance level: the probability of rejecting $H_0$ when it is in fact true.",
        "$p$-value: the probability, if $H_0$ is true, of a result at least as extreme as the one observed.",
        "A test gives evidence, not proof. Not rejecting $H_0$ does not show that it is true."],
      traps: [{ text: "Saying that the $p$-value is the probability that $H_0$ is true." },
        { text: "Giving a definition with no reference to the situation when the question says \"in context\"." }],
      variations: [
        { v: "A", t: "Explain the terms", m: 4,
          q: "A baker thinks that more than 30% of her customers would buy a new loaf. She asks a random sample of customers and carries out a test at the 5% level. (a) State the null and alternative hypotheses, and define the letter that you use. (2) (b) Explain, in context, the meaning of the 5% significance level. (1) (c) Explain what is meant by the critical region of the test. (1)",
          steps: [["(a) $p$ is the proportion of all her customers who would buy the loaf.", "B1", "All customers, not the sample"],
            ["$H_0: p = 0.3$, $H_1: p > 0.3$", "B1", "\"More than\""],
            ["(b) There is a probability of at most 0.05 of concluding that more than 30% would buy it when in fact the proportion is 30%.", "B1", "Wrongly rejecting $H_0$, in context"],
            ["(c) The numbers of customers in the sample who say they would buy it that would lead her to reject $H_0$.", "B1", "Values of the test statistic"]] },
        { v: "B", t: "Find the errors", m: 5,
          q: "To test whether a coin is biased towards heads, Finn throws it 20 times and gets 14 heads. He writes:\n\n\"$H_0: X = 10$, $H_1: X > 10$. $P(X = 14) = 0.037 < 0.05$. So the coin is biased.\"\n\n(a) Identify three errors in his work. (3) (b) Carry out the last two steps of the test correctly. (2)",
          steps: [["(a) The hypotheses should be about the probability of a head: $H_0: p = 0.5$, $H_1: p > 0.5$.", "B1", "Parameter, not the count"],
            ["He should find $P(X \\ge 14)$, not $P(X = 14)$.", "B1", "\"At least as extreme\""],
            ["The conclusion is too certain: it should be about evidence that the coin is biased towards heads.", "B1", "Not proof"],
            ["(b) $P(X \\ge 14) = 0.0577$", "M1", "$1 - P(X \\le 13)$ with $\\mathrm{B}(20, 0.5)$"],
            ["$0.0577 > 0.05$, so there is insufficient evidence that the coin is biased towards heads.", "A1", "The opposite of Finn's conclusion"]] },
        { v: "C", t: "Many tests at 5%", m: 5,
          q: "A company tests 60 foods, one at a time, to see whether any is linked with better sleep. Each test is at the 5% level. In fact none of the foods has any effect. (a) Find the expected number of significant results. (1) (b) Find the probability of at least one significant result in the first 10 independent tests, taking the probability of a significant result as 0.05. (2) (c) The company reports only one result: \"Test shows that cherries improve sleep\". Give two criticisms of this report. (2)",
          steps: [["(a) $60 \\times 0.05 = 3$", "B1", "$H_0$ is wrongly rejected in about 1 test in 20"],
            ["(b) $1 - 0.95^{10}$", "M1", "At least one"],
            ["$= 0.401$", "A1", "awrt 0.401"],
            ["(c) With 60 tests, a few significant results are expected by chance alone, so this one may be such a result.", "B1", "Uses the meaning of the level"],
            ["A test gives evidence, not proof, and the other 59 tests should be reported (or the cherry test repeated with new data).", "B1", "A second, different point"]] }
      ]
    }],
    practice: [
      [1, 3, "For a random sample of 9 days, the PMCC between the temperature at noon and the number of hot drinks sold by a kiosk is $-0.644$. The critical value for a one-tailed 5% test with $n = 9$ is 0.5822. Test, at the 5% level, whether there is a negative correlation. State your hypotheses.", ["B1: $H_0: \\rho = 0$, $H_1: \\rho < 0$", "M1: $-0.644 < -0.5822$, so reject $H_0$", "A1: there is evidence of a negative correlation between temperature and hot drinks sold"], { arch: "m.pmcc-test" }],
      [1, 3, "A test of $H_0: p = 0.55$ against $H_1: p > 0.55$ uses a random sample of 26. Find the critical region for a 5% level of significance.", ["M1: uses $X \\sim \\mathrm{B}(26, 0.55)$", "A1: $P(X \\ge 18) = 0.102$ and $P(X \\ge 19) = 0.0467$", "A1: $X \\ge 19$"], { arch: "m.critical-region" }],
      [2, 6, "A researcher has data for the 14 largest lakes in a country. She finds that the PMCC between depth and surface area is 0.55. One-tail critical values for $n = 14$ are 0.4575 (5%), 0.5324 (2.5%) and 0.6120 (1%).", [], { parts: [
        [3, "Test, at the 5% level, whether there is a correlation between depth and surface area.", ["B1: $H_0: \\rho = 0$, $H_1: \\rho \\ne 0$, critical value 0.5324", "M1: $0.55 > 0.5324$, so reject $H_0$", "A1: there is evidence of a correlation between the depth and the surface area of the lakes"]],
        [1, "State whether the conclusion would be the same at the 2% level.", ["B1: no: the critical value is 0.6120 and $0.55 < 0.6120$"]],
        [2, "Give a reason why the data are not suitable for a test about all the lakes in the country.", ["B1: the 14 largest lakes are not a random sample", "B1: they are likely to differ from the smaller lakes, so the result may not apply to them"]]
      ], arch: "m.pmcc-test" }],
      [2, 7, "A test of $H_0: p = 0.05$ against $H_1: p \\ne 0.05$ uses a random sample of 70 and a 5% level of significance. The probability in each tail should be as close as possible to 2.5%.", [], { parts: [
        [5, "Find the critical region.", ["M1: uses $X \\sim \\mathrm{B}(70, 0.05)$", "M1: $P(X = 0) = 0.0276$ and $P(X \\le 1) = 0.1292$", "A1: $X = 0$ in the lower tail", "M1: $P(X \\ge 8) = 0.0234$ and $P(X \\ge 7) = 0.0604$", "A1: $X \\ge 8$ in the upper tail"]],
        [1, "Find the actual significance level.", ["B1: $0.0276 + 0.0234 = 0.051$ (awrt 0.051)"]],
        [1, "Explain how the critical region changes if neither tail may be more than 2.5%.", ["B1: $X = 0$ is no longer in it, as $0.0276 > 0.025$, so it is only $X \\ge 8$"]]
      ], arch: "m.critical-region" }],
      [2, 4, "A newspaper says: \"A study tested whether a new lamp helps plants to grow taller. The $p$-value was 0.03, so there is a 97% probability that the lamp works.\"", [], { parts: [
        [2, "Explain what the $p$-value of 0.03 means here.", ["B1: it is a probability found on the assumption that the lamp has no effect ($H_0$ true)", "B1: it is the probability of a result at least as extreme as the one in the study"]],
        [2, "Write a correct conclusion for a test at the 5% level, and state how it would change for a test at the 1% level.", ["B1: $0.03 < 0.05$: there is evidence that the lamp helps plants to grow taller", "B1: $0.03 > 0.01$: at the 1% level there is insufficient evidence"]]
      ], arch: "m.test-language" }],
      [2, 5, "A test uses $X \\sim \\mathrm{B}(24, 0.25)$ and the critical region $X \\le 1$ or $X \\ge 11$.", [], { parts: [
        [2, "Write down the null and alternative hypotheses of the test.", ["B1: $H_0: p = 0.25$", "B1: $H_1: p \\ne 0.25$"]],
        [2, "Find the actual significance level of the test.", ["M1: $P(X \\le 1) + P(X \\ge 11) = 0.0090 + 0.0213$", "A1: 0.0304 (awrt 0.030)"]],
        [1, "Write down the acceptance region.", ["B1: $2 \\le X \\le 10$"]]
      ], arch: "m.critical-region" }],
      [2, 5, "A physiotherapist records the number of hours of exercise a week, $x$, and the grip strength, $y$ kg, of a random sample of 8 patients.\n\n| $x$ | 2.1 | 3.4 | 4.0 | 5.2 | 6.1 | 7.3 | 8.5 | 9.0 |\n|---|---|---|---|---|---|---|---|---|\n| $y$ | 31 | 28 | 35 | 30 | 41 | 33 | 38 | 44 |", [], { parts: [
        [1, "Use your calculator to find the product moment correlation coefficient between $x$ and $y$.", ["B1: $r = 0.724$ (awrt)"]],
        [3, "The $p$-value for a two-tailed test of these data is 0.042. Test, at the 5% level, whether there is a correlation between hours of exercise and grip strength.", ["B1: $H_0: \\rho = 0$, $H_1: \\rho \\ne 0$", "M1: $0.042 < 0.05$, so reject $H_0$ (the $p$-value is already for two tails, so it is not compared with 0.025)", "A1: there is evidence of a correlation between hours of exercise a week and grip strength"]],
        [1, "An assistant enters the same data and gets 1.72. Without finding $r$ again, explain how you know that this is wrong.", ["B1: $r$ is always between $-1$ and 1"]]
      ], arch: "m.pmcc-test" }],
      [3, 8, "An engineer believes that the time, $t$ seconds, that a pan takes to cool and its temperature, $y$ degrees above the room, are linked by $y = ab^t$. For 11 randomly chosen times she finds that the PMCC between $t$ and $\\log_{10} y$ is $-0.992$, and that the PMCC between $t$ and $y$ is $-0.934$. The critical value for a one-tailed 0.5% test with $n = 11$ is 0.7348.", [], { parts: [
        [3, "Test, at the 1% level, whether there is a correlation between $t$ and $\\log_{10} y$.", ["B1: $H_0: \\rho = 0$, $H_1: \\rho \\ne 0$", "M1: $0.992 > 0.7348$ (0.5% in each tail), so reject $H_0$", "A1: there is evidence of a correlation between $t$ and $\\log_{10} y$"]],
        [2, "Explain which of the two values of the PMCC supports her model, and why.", ["B1: $-0.992$, between $t$ and $\\log_{10} y$, as $\\log_{10} y = \\log_{10} a + t\\log_{10} b$ is linear in $t$", "B1: it is closer to $-1$ than $-0.934$, so the points for the logs lie closer to a straight line"]],
        [3, "The regression line is $\\log_{10} y = 1.88 - 0.0031t$. Find $a$ and $b$, and interpret $a$ in context.", ["M1: $a = 10^{1.88}$ or $b = 10^{-0.0031}$", "A1: $a = 75.9$ and $b = 0.993$", "B1: the pan starts about 76 degrees above the temperature of the room"]]
      ], arch: "m.pmcc-test" }],
      [3, 8, "A machine is said to be faulty if more than 15% of the seals it makes leak. A random sample of 40 seals is tested, using $H_0: p = 0.15$ and $H_1: p > 0.15$, and the machine is stopped if 11 or more leak.", [], { parts: [
        [2, "Find the probability that the machine is stopped when $p$ is in fact 0.15, and state the name for this probability.", ["B1: $P(X \\ge 11) = 0.0299$ (awrt)", "B1: the actual significance level"]],
        [2, "Find the probability that the machine is NOT stopped when $p$ is in fact 0.3.", ["M1: $P(X \\le 10)$ with $X \\sim \\mathrm{B}(40, 0.3)$", "A1: 0.309 (awrt)"]],
        [2, "The manager says \"the machine was not stopped, so no more than 15% of the seals leak\". Use your last answer to explain why this is wrong.", ["B1: even when 30% leak there is a probability of about 0.31 that the machine is not stopped", "B1: so a result that is not significant is not proof that $H_0$ is true"]],
        [2, "The rule is changed to \"stop if 10 or more leak\". State the effect on each of the two probabilities.", ["B1: the significance level increases (to 0.0672)", "B1: the probability of missing a faulty machine decreases"]]
      ], arch: "m.test-language" }]
    ]
  };

  /* ================= S5.2 Test for a proportion ================= */
  L["S5.2"] = {
    archetypes: [{
      id: "m.binomial-test",
      rules: ["$H_0: p = p_0$ keeps the old value. The words of the claim give $H_1$: more is $>$, fewer is $<$, changed is $\\ne$.",
        "State the model under $H_0$: $X \\sim \\mathrm{B}(n, p_0)$.",
        "Find the tail that contains the observed value: $P(X \\ge x)$ when $x$ is above $np_0$, $P(X \\le x)$ when it is below.",
        "Compare with the level. For a two-tailed test compare one tail with HALF the level.",
        "Two sentences to finish: reject or do not reject $H_0$; then the evidence about the proportion, in context."],
      traps: [{ text: "Using $P(X = x)$. A single value is nearly always small and shows nothing." },
        { text: "Writing $P(X \\ge 22) = 1 - P(X \\le 22)$: it is $1 - P(X \\le 21)$." },
        { text: "\"Accept $H_0$, so the proportion has not changed.\" Say \"insufficient evidence\"." }],
      variations: [
        { v: "A", t: "Has it increased?", m: 5,
          q: "In the past 35% of the calls to a help line were solved in under five minutes. After the staff have been trained, a random sample of 45 calls contains 22 that were solved in under five minutes. Test, at the 5% level, whether the proportion has increased. State your hypotheses clearly.",
          steps: [["$H_0: p = 0.35$, $H_1: p > 0.35$", "B1", "Both, in $p$"],
            ["Under $H_0$, $X \\sim \\mathrm{B}(45, 0.35)$", "M1", "The model stated or used"],
            ["$P(X \\ge 22) = 1 - P(X \\le 21) = 0.0382$", "A1", "awrt 0.0382"],
            ["$0.0382 < 0.05$, so reject $H_0$.", "M1", "A correct comparison"],
            ["There is evidence that the proportion of calls solved in under five minutes has increased.", "A1", "In context"]],
          methods: [{ name: "The $p$-value", rec: true, when: "Quickest: one probability.", lines: [["$P(X \\ge 22) = 0.0382 < 0.05$", "M1 A1 M1"]] },
            { name: "The critical region", when: "When the question asks for it, or several samples are to be judged.", lines: [["$P(X \\ge 21) = 0.0708$, $P(X \\ge 22) = 0.0382$, so $X \\ge 22$", "M1 A1"], ["22 is in the critical region", "M1"]], slip: "Show both probabilities, not only the one that works." }] },
        { v: "B", t: "Has it decreased?", m: 5,
          q: "A council finds that 22% of its recycling bins contain the wrong kinds of rubbish. It sends every home a leaflet. Afterwards 11 bins in a random sample of 80 contain the wrong kinds of rubbish. Test, at the 5% level, whether the leaflet has been followed by a fall in the proportion.",
          steps: [["$H_0: p = 0.22$, $H_1: p < 0.22$", "B1", "\"Fall\""],
            ["$X \\sim \\mathrm{B}(80, 0.22)$", "M1", "Under $H_0$; 17.6 expected"],
            ["$P(X \\le 11) = 0.0445$", "A1", "awrt 0.0445, or the critical region $X \\le 11$"],
            ["$0.0445 < 0.05$, so reject $H_0$.", "M1", "Comparison"],
            ["There is evidence that the proportion of bins with the wrong kinds of rubbish has fallen.", "A1", "The test does not show that the leaflet was the cause"]] },
        { v: "C", t: "Has it changed? (two-tailed)", m: 5,
          q: "Five years ago 62% of the pupils at a school walked to school. In a random sample of 32 pupils this year, 14 walk. Test, at the 5% level, whether the proportion has changed.",
          steps: [["$H_0: p = 0.62$, $H_1: p \\ne 0.62$", "B1", "\"Changed\": two-tailed"],
            ["$X \\sim \\mathrm{B}(32, 0.62)$; $np = 19.84$, so use the lower tail.", "M1", "14 is below the expected number"],
            ["$P(X \\le 14) = 0.0275$", "A1", "awrt 0.0275, or the lower critical region $X \\le 13$, from $P(X \\le 13) = 0.0115$"],
            ["$0.0275 > 0.025$, so do not reject $H_0$.", "M1", "Half the level in one tail"],
            ["There is insufficient evidence that the proportion of pupils who walk to school has changed.", "A1", "In context, not \"it has not changed\""]],
          trap: "Compared with 0.05 the result looks significant. In a two-tailed test compare with 0.025, or double the tail: $0.0549 > 0.05$." },
        { v: "D", t: "A large sample: use a Normal approximation", m: 8,
          q: "A radio station believes that 55% of adults in its area listen to it. In a random sample of 500 adults, 252 say that they listen. Use a suitable approximation to test, at the 5% level, whether the station's figure is wrong.",
          steps: [["$H_0: p = 0.55$, $H_1: p \\ne 0.55$", "B1", "\"Wrong\": either way"],
            ["$X \\sim \\mathrm{B}(500, 0.55)$", "B1", "The exact model"],
            ["$n$ is large and $p$ is close to 0.5, so $Y \\sim \\mathrm{N}(275, 123.75)$", "M1", "$np$ and $np(1 - p)$"],
            ["$P(X \\le 252) \\approx P(Y < 252.5)$", "M1", "Continuity correction"],
            ["$P\\left(Z < \\frac{252.5 - 275}{\\sqrt{123.75}}\\right) = P(Z < -2.02\\ldots)$", "M1", "Standardises; may be implied"],
            ["$= 0.0216$", "A1", "awrt 0.0216"],
            ["$0.0216 < 0.025$, so reject $H_0$.", "M1", "Half the level"],
            ["There is evidence that the proportion of adults who listen is not 55%.", "A1", "In context"]] },
        { v: "E", t: "One $p$-value, two levels", m: 6,
          q: "A fairground wheel has eight equal sections, one of them red. The owner says that it is fair. In 36 spins it stops on red 9 times. (a) Find the $p$-value for a test of whether the probability of red is greater than $\\frac{1}{8}$. (3) (b) State the conclusion at (i) the 5% level, (ii) the 1% level. (2) (c) State an assumption about the spins that the test needs. (1)",
          steps: [["(a) $H_0: p = \\frac{1}{8}$, $H_1: p > \\frac{1}{8}$", "B1", "In $p$"],
            ["$X \\sim \\mathrm{B}\\left(36, \\frac{1}{8}\\right)$, $P(X \\ge 9) = 1 - P(X \\le 8)$", "M1", "The upper tail"],
            ["$= 0.0299$", "A1", "awrt 0.0299"],
            ["(b) (i) $0.0299 < 0.05$: there is evidence that red comes up more often than on a fair wheel.", "B1", "Significant at 5%"],
            ["(ii) $0.0299 > 0.01$: there is insufficient evidence of this.", "B1", "Not significant at 1%"],
            ["(c) The spins are independent, with the same probability of red each time.", "B1", "A binomial condition in context"]] }
      ]
    }, {
      id: "m.significance", title: "What a significant result does and does not show", match: "sample size|significan",
      rules: ["The same sample proportion is stronger evidence when the sample is larger.",
        "With a small sample a real change can easily be missed.",
        "Significant means \"unlikely by chance if $H_0$ is true\". It does not mean large, important or caused by something.",
        "A conclusion reaches only the population that was sampled at random."],
      traps: [{ text: "Comparing two samples by their proportions alone, with no thought for their sizes." },
        { text: "Writing \"the training caused the increase\" at the end of a test." }],
      variations: [
        { v: "A", t: "The same proportion, three sample sizes", m: 5,
          q: "A test uses $H_0: p = 0.2$ and $H_1: p > 0.2$ at the 5% level. In each of three random samples, 30% are successes: 6 out of 20, 18 out of 60 and 30 out of 100. (a) Find the $p$-value for each sample. (3) (b) State which are significant, and what this shows about the size of a sample. (2)",
          steps: [["(a) $P(X \\ge 6) = 0.196$ for $\\mathrm{B}(20, 0.2)$", "B1", "awrt 0.196"],
            ["$P(X \\ge 18) = 0.0427$ for $\\mathrm{B}(60, 0.2)$", "B1", "awrt 0.0427"],
            ["$P(X \\ge 30) = 0.0112$ for $\\mathrm{B}(100, 0.2)$", "B1", "awrt 0.011"],
            ["(b) The samples of 60 and 100 are significant; the sample of 20 is not.", "B1", "Each compared with 0.05"],
            ["The same proportion gives stronger evidence from a larger sample.", "B1", "Less variation by chance"]] },
        { v: "B", t: "How large must the sample be?", m: 4,
          q: "7% of the eggs from a farm are cracked. A new box is tried, and a random sample of $n$ eggs contains no cracked eggs. Find the least value of $n$ for which this is evidence, at the 5% level, that the proportion of cracked eggs has fallen.",
          steps: [["Under $H_0: p = 0.07$, $P(X = 0) = 0.93^n$", "M1", "The $p$-value when none is cracked"],
            ["$0.93^n < 0.05$", "M1", "Must be below the level"],
            ["$n > \\frac{\\log 0.05}{\\log 0.93} = 41.3$", "M1", "Or trial with both $n = 41$ (0.0510) and $n = 42$ (0.0475)"],
            ["$n = 42$", "A1", "cao"]] },
        { v: "C", t: "Judge a claim made from a test", m: 5,
          q: "30% of the students at a college eat breakfast there. The college starts to play music in the hall. The next week, 34 of the first 85 students to arrive on Monday eat breakfast. The $p$-value for a test of whether the proportion has increased is 0.031. A manager says, \"This proves that music makes students eat breakfast.\" (a) State, with a reason, whether the result is significant at the 5% level. (1) (b) Give three criticisms of the manager's statement or of the method. (3) (c) Suggest one improvement to the method. (1)",
          steps: [["(a) Yes, as $0.031 < 0.05$.", "B1", "Compared with the level"],
            ["(b) A test gives evidence, not proof.", "B1", "The word \"proves\""],
            ["Another change, such as colder weather or a new menu, could be the cause.", "B1", "Significant does not mean caused by"],
            ["The first 85 to arrive are not a random sample: early students may be more likely to want breakfast.", "B1", "Bias in the sample"],
            ["(c) Take a random sample of students over several days.", "B1", "Fixes one of the faults"]] }
      ]
    }],
    practice: [
      [1, 5, "A gym says that 70% of its members renew their membership. After a new pool opens, 26 of a random sample of 30 members renew. Test, at the 5% level, whether the proportion has increased.", ["B1: $H_0: p = 0.7$, $H_1: p > 0.7$", "M1: uses $X \\sim \\mathrm{B}(30, 0.7)$", "A1: $P(X \\ge 26) = 0.0302$ (awrt), or the critical region $X \\ge 26$", "M1: $0.0302 < 0.05$, so reject $H_0$", "A1: there is evidence that the proportion of members who renew has increased"], { arch: "m.binomial-test" }],
      [1, 3, "A test of $H_0: p = 0.4$ against $H_1: p < 0.4$ has a $p$-value of 0.068. A student writes \"Accept $H_0$, so 40% is correct.\"", [], { parts: [
        [1, "State whether the result is significant at the 5% level.", ["B1: no, as $0.068 > 0.05$"]],
        [2, "Correct the student's conclusion, and explain why it was wrong.", ["B1: there is insufficient evidence that $p$ is less than 0.4", "B1: the test has not shown that $p = 0.4$: other values near it would also fit the data"]]
      ], arch: "m.significance" }],
      [2, 6, "In a wood 25% of the oak trees had a certain disease ten years ago. A ranger examines a random sample of 24 oak trees and finds that 2 have it.", [], { parts: [
        [5, "Test, at the 5% level, whether the proportion has changed.", ["B1: $H_0: p = 0.25$, $H_1: p \\ne 0.25$", "M1: $P(X \\le 2)$ with $X \\sim \\mathrm{B}(24, 0.25)$", "A1: 0.0398 (awrt), or the lower critical region $X \\le 1$", "M1: $0.0398 > 0.025$, so do not reject $H_0$", "A1: there is insufficient evidence that the proportion of oak trees with the disease has changed"]],
        [1, "The ranger had believed, before the survey, that the disease had become less common. State how the result of the test would differ.", ["B1: a one-tailed test: $0.0398 < 0.05$, so there would be evidence of a decrease"]]
      ], arch: "m.binomial-test" }],
      [2, 7, "12% of the books borrowed from a library used to be returned late. The library now sends reminders. A random sample of 90 loans is checked.", [], { parts: [
        [4, "Find the critical region for a test, at the 5% level, of whether the proportion has fallen.", ["B1: $H_0: p = 0.12$, $H_1: p < 0.12$", "M1: uses $X \\sim \\mathrm{B}(90, 0.12)$", "A1: $P(X \\le 5) = 0.0337$ and $P(X \\le 6) = 0.0740$", "A1: $X \\le 5$"]],
        [1, "State the actual significance level.", ["B1: 0.0337 (awrt)"]],
        [2, "Five of the 90 loans were returned late. Complete the test.", ["M1: 5 is in the critical region, so reject $H_0$", "A1: there is evidence that the proportion returned late has fallen"]]
      ], arch: "m.binomial-test" }],
      [2, 5, "A website says that 40% of its users are under 21. Ravi thinks that the true proportion is higher. He asks $n$ users chosen at random, and all of them are under 21.", [], { parts: [
        [3, "Find the least value of $n$ for which this is evidence for Ravi's belief at the 5% level.", ["M1: $0.4^n < 0.05$", "M1: $0.4^3 = 0.064$ and $0.4^4 = 0.0256$ (or logs)", "A1: $n = 4$"]],
        [2, "Explain why Ravi should use a much larger sample.", ["B1: with a small sample even one user aged 21 or over would make the result not significant", "B1: so a true proportion a little above 40% would usually be missed"]]
      ], arch: "m.significance" }],
      [3, 7, "30% of the voters in a town supported a plan last year. This year 12 out of a random sample of 65 support it.", [], { parts: [
        [5, "Test, at the 5% level, whether the level of support has changed.", ["B1: $H_0: p = 0.3$, $H_1: p \\ne 0.3$", "M1: $P(X \\le 12)$ with $X \\sim \\mathrm{B}(65, 0.3)$", "A1: 0.0253 (awrt), or the lower critical region $X \\le 11$", "M1: $0.0253 > 0.025$, so do not reject $H_0$", "A1: there is insufficient evidence that the proportion who support the plan has changed"]],
        [2, "Find the greatest number of supporters in the sample that would have been evidence of a change in this direction, giving the probability that you use.", ["M1: $P(X \\le 11) = 0.0121$ (awrt)", "A1: 11"]]
      ], arch: "m.binomial-test" }],
      [3, 9, "The length of a nail made by a machine is modelled by $\\mathrm{N}(20, 1.56^2)$, in mm. Nails shorter than 18 mm are rejected.", [], { parts: [
        [1, "Show that the probability that a nail is rejected is approximately 0.1.", ["B1: $P(L < 18) = 0.0999$, which is approximately 0.1"]],
        [5, "After a repair, 11 nails in a random sample of 60 are rejected. Using $p = 0.1$ for the old machine, test, at the 5% level, whether the proportion rejected has increased.", ["B1: $H_0: p = 0.1$, $H_1: p > 0.1$", "M1: $P(X \\ge 11)$ with $X \\sim \\mathrm{B}(60, 0.1)$", "A1: 0.0342 (awrt), or the critical region $X \\ge 11$", "M1: $0.0342 < 0.05$, so reject $H_0$", "A1: there is evidence that the proportion of nails rejected has increased"]],
        [3, "Give two different ways in which the distribution of the lengths could have changed to cause this, and say what to measure to find out which has happened.", ["B1: the mean length could have decreased", "B1: the standard deviation could have increased", "B1: find the mean and the standard deviation of the lengths of a sample of nails"]]
      ], arch: "m.binomial-test" }],
      [3, 8, "A company says that 45% of people prefer its tea. In a random sample of 28 people, 18 prefer it. The company then says, \"We have shown that more than 45% of people prefer our tea.\"", [], { parts: [
        [3, "Find the $p$-value for a test of whether the proportion is more than 45%.", ["B1: $H_0: p = 0.45$, $H_1: p > 0.45$", "M1: $1 - P(X \\le 17)$ with $X \\sim \\mathrm{B}(28, 0.45)$", "A1: 0.0315 (awrt)"]],
        [2, "State the conclusion at the 5% level and at the 2.5% level.", ["B1: significant at 5%: evidence that the proportion is more than 45%", "B1: not significant at 2.5%, as $0.0315 > 0.025$"]],
        [3, "Comment on the company's statement, and on its choice of significance level, if the level was chosen after the sample had been taken.", ["B1: \"shown\" is too strong: the test gives evidence only", "B1: the evidence is not strong, as it depends on the level used", "B1: the level should be fixed before the data are seen, or it can be chosen to give the result that is wanted"]]
      ], arch: "m.significance" }]
    ]
  };

  /* ================= S5.3 Test for the mean of a Normal distribution ================= */
  L["S5.3"] = {
    archetypes: [{
      id: "m.normal-test",
      rules: ["Hypotheses in $\\mu$, the population mean. $\\bar{x}$ is the evidence, never part of a hypothesis.",
        "Under $H_0$, $\\bar{X} \\sim \\mathrm{N}\\left(\\mu_0, \\frac{\\sigma^2}{n}\\right)$: the standard deviation of the mean is $\\frac{\\sigma}{\\sqrt{n}}$.",
        "Find the probability of a mean at least as far from $\\mu_0$ as $\\bar{x}$, on the side where $\\bar{x}$ lies.",
        "Compare with the level, or with half of it for a two-tailed test.",
        "Conclude about the population mean, in context."],
      traps: [{ text: "Using $\\sigma$ instead of $\\frac{\\sigma}{\\sqrt{n}}$: that tests one observation, not a mean." },
        { text: "Centring the distribution on $\\bar{x}$ instead of on $\\mu_0$." },
        { text: "Using a continuity correction: the mean of a Normal variable is continuous." }],
      variations: [
        { v: "A", t: "Has the mean increased?", m: 5,
          q: "The typing speeds of the staff in an office were Normally distributed with mean 64 and standard deviation 5.2 words per minute. After a course, a random sample of 20 staff has a mean speed of 66.1 words per minute. Assuming that the standard deviation has not changed, test at the 5% level whether the mean speed has increased.",
          steps: [["$H_0: \\mu = 64$, $H_1: \\mu > 64$", "B1", "Both, in $\\mu$"],
            ["Under $H_0$, $\\bar{X} \\sim \\mathrm{N}\\left(64, \\frac{5.2^2}{20}\\right)$", "M1", "Variance divided by $n$"],
            ["$P(\\bar{X} > 66.1) = 0.0355$", "A1", "awrt 0.0355"],
            ["$0.0355 < 0.05$, so reject $H_0$.", "M1", "Comparison"],
            ["There is evidence that the mean typing speed has increased.", "A1", "In context"]],
          methods: [{ name: "Probability", rec: true, when: "One calculator step, and it gives the $p$-value.", lines: [["$P(\\bar{X} > 66.1) = 0.0355 < 0.05$", "A1 M1"]] },
            { name: "Test statistic", when: "When the question gives or asks for $z$.", lines: [["$z = \\frac{66.1 - 64}{5.2 / \\sqrt{20}} = 1.806$", "A1"], ["$1.806 > 1.6449$, so reject $H_0$", "M1"]], slip: "Compare $z$ with a $z$ value, not with 0.05." }] },
        { v: "B", t: "Has the mean changed? (two-tailed)", m: 6,
          q: "A machine fills jars with honey. The mass of honey in a jar is Normally distributed with mean 340 g and standard deviation 11 g. After the machine has been moved, a random sample of 25 jars has a mean mass of 335.4 g. (a) Test, at the 5% level, whether the mean mass has changed. (5) (b) State the $p$-value of the test. (1)",
          steps: [["(a) $H_0: \\mu = 340$, $H_1: \\mu \\ne 340$", "B1", "\"Changed\""],
            ["$\\bar{X} \\sim \\mathrm{N}\\left(340, \\frac{11^2}{25}\\right)$, standard deviation 2.2", "M1", "Model for the mean"],
            ["$P(\\bar{X} < 335.4) = 0.0183$", "A1", "awrt 0.0183", normal(340, 2.2, [[320, 335.4]], [[335.4, "335.4"]], { xl: "sample mean (g)" })],
            ["$0.0183 < 0.025$, so reject $H_0$.", "M1", "Half the level in each tail"],
            ["There is evidence that the mean mass of honey in a jar has changed.", "A1", "In context"],
            ["(b) $2 \\times 0.0183 = 0.0365$", "B1", "awrt 0.037; two tails"]] },
        { v: "C", t: "Not significant", m: 6,
          q: "The time that a train takes for a journey is Normally distributed with mean 52 minutes and standard deviation 6.4 minutes. The timetable is changed. A random sample of 36 journeys then has a mean time of 50.4 minutes. (a) Test, at the 5% level, whether the mean time has decreased. (5) (b) State an assumption that you made about the times. (1)",
          steps: [["(a) $H_0: \\mu = 52$, $H_1: \\mu < 52$", "B1", "\"Decreased\""],
            ["$\\bar{X} \\sim \\mathrm{N}\\left(52, \\frac{6.4^2}{36}\\right)$", "M1", "Model for the mean"],
            ["$P(\\bar{X} < 50.4) = 0.0668$", "A1", "awrt 0.0668, or $z = -1.5$"],
            ["$0.0668 > 0.05$, so do not reject $H_0$.", "M1", "Or $-1.5 > -1.6449$"],
            ["There is insufficient evidence that the mean journey time has decreased.", "A1", "Not \"it has stayed the same\""],
            ["(b) The standard deviation is still 6.4 minutes.", "B1", "Or: the times are still Normally distributed"]] },
        { v: "D", t: "From raw data, at two levels", m: 7,
          q: "The lengths of the leaves on a type of plant are Normally distributed with mean 20.5 cm and standard deviation 1.3 cm. A gardener uses a new plant food and measures 8 leaves chosen at random. Their lengths, in cm, are\n\n21.4, 19.8, 22.7, 20.9, 23.1, 21.8, 20.2, 22.5\n\nTest whether the mean length is greater with the new food (a) at the 5% level, (6) (b) at the 1% level. (1)",
          steps: [["(a) $\\bar{x} = \\frac{172.4}{8} = 21.55$", "B1", "cao"],
            ["$H_0: \\mu = 20.5$, $H_1: \\mu > 20.5$", "B1", "In $\\mu$"],
            ["$\\bar{X} \\sim \\mathrm{N}\\left(20.5, \\frac{1.3^2}{8}\\right)$", "M1", "Uses the given $\\sigma$, not the sample's"],
            ["$P(\\bar{X} > 21.55) = 0.0112$", "A1", "awrt 0.0112"],
            ["$0.0112 < 0.05$, so reject $H_0$.", "M1", "Comparison"],
            ["There is evidence that the mean length is greater with the new food.", "A1", "In context"],
            ["(b) $0.0112 > 0.01$: at the 1% level there is insufficient evidence of this.", "B1", "Only the comparison changes"]] }
      ]
    }, {
      id: "m.normal-critical", title: "Critical region for a sample mean, and working backwards", match: "critical region for the (sample )?mean|sample mean",
      rules: ["One-tailed: the critical value is $\\mu_0 \\pm z\\frac{\\sigma}{\\sqrt{n}}$ with $z = 1.6449$ at 5% and 2.3263 at 1%.",
        "Two-tailed: $z = 1.9600$ at 5% and 2.5758 at 1%, with a region at each end.",
        "The variable is continuous, so the actual significance level is exactly the level chosen.",
        "Unknown $n$ or $\\sigma$: put the letter in $\\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}$, set up an inequality with $z$ and solve.",
        "Round $n$ up to a whole number."],
      traps: [{ text: "Giving the critical region in terms of $X$ instead of $\\bar{X}$." },
        { text: "Forgetting to square at the end: $\\sqrt{n} > 8.22$ gives $n > 67.6$." }],
      variations: [
        { v: "A", t: "One tail, then judge a sample", m: 5,
          q: "The number of hours, $X$, that adults in a town sleep each night is modelled by a Normal distribution with mean 7.2 and standard deviation 1.5. A doctor believes that shift workers sleep for less time. She takes a random sample of 45 shift workers. (a) Find the critical region for the sample mean, for a test at the 5% level. (4) (b) The sample mean is 6.8 hours. State the conclusion. (1)",
          steps: [["(a) $H_0: \\mu = 7.2$, $H_1: \\mu < 7.2$", "B1", "Lower tail"],
            ["$\\bar{X} \\sim \\mathrm{N}\\left(7.2, \\frac{1.5^2}{45}\\right)$", "M1", "Model for the mean"],
            ["$7.2 - 1.6449 \\times \\frac{1.5}{\\sqrt{45}}$", "M1", "Or inverse Normal with area 0.05"],
            ["$\\bar{X} < 6.83$", "A1", "awrt 6.83"],
            ["(b) $6.8 < 6.83$, so there is evidence that shift workers sleep for less time on average.", "B1ft", "Their region, in context"]] },
        { v: "B", t: "Two tails", m: 5,
          q: "$X \\sim \\mathrm{N}(\\mu, 4.8^2)$. A random sample of 50 observations is used to test $H_0: \\mu = 30$ against $H_1: \\mu \\ne 30$ at the 5% level. (a) Find the critical region for $\\bar{X}$. (4) (b) Write down the probability of rejecting $H_0$ when $\\mu = 30$. (1)",
          steps: [["(a) $\\bar{X} \\sim \\mathrm{N}\\left(30, \\frac{4.8^2}{50}\\right)$", "M1", "Under $H_0$"],
            ["$z = 1.9600$", "B1", "2.5% in each tail"],
            ["$30 \\pm 1.96 \\times \\frac{4.8}{\\sqrt{50}}$", "M1", "Both ends"],
            ["$\\bar{X} < 28.7$ or $\\bar{X} > 31.3$", "A1", "awrt both (28.67 and 31.33)", normal(30, 0.6788, [[26, 28.67], [31.33, 34]], [[28.67, "28.67"], [31.33, "31.33"]], { xl: "sample mean" })],
            ["(b) 0.05", "B1", "Exactly the level, as $\\bar{X}$ is continuous"]] },
        { v: "C", t: "Find the least sample size", m: 5,
          q: "The masses of the bread rolls made by a baker are Normally distributed with standard deviation 6 g. A test of $H_0: \\mu = 40$ against $H_1: \\mu < 40$, at the 5% level, uses a random sample of $n$ rolls. The sample mean is 38.8 g. Find the least value of $n$ for which this is evidence that the mean mass is less than 40 g.",
          steps: [["$z = \\frac{38.8 - 40}{6 / \\sqrt{n}}$", "M1", "Standardises with $\\sqrt{n}$"],
            ["$\\frac{-1.2\\sqrt{n}}{6} < -1.6449$", "M1", "An inequality with the critical value"],
            ["$\\sqrt{n} > 8.2245$", "A1", "awrt 8.22"],
            ["$n > 67.6$", "M1", "Squares"],
            ["$n = 68$", "A1", "Rounded up"]] },
        { v: "D", t: "Find the possible values of $\\sigma$", m: 5,
          q: "A random sample of 36 observations from $\\mathrm{N}(\\mu, \\sigma^2)$ has a mean that is 2.4 more than the value of $\\mu$ in $H_0$. The result is significant in a one-tailed test at the 5% level, but not in a two-tailed test at the 5% level. Find the range of possible values of $\\sigma$.",
          steps: [["$z = \\frac{2.4}{\\sigma / \\sqrt{36}} = \\frac{14.4}{\\sigma}$", "M1", "The test statistic in terms of $\\sigma$"],
            ["One-tailed: $\\frac{14.4}{\\sigma} > 1.6449$", "M1", "In the critical region"],
            ["$\\sigma < 8.75$", "A1", "awrt 8.75"],
            ["Two-tailed: $\\frac{14.4}{\\sigma} < 1.96$", "M1", "Not in the critical region"],
            ["$\\sigma > 7.35$, so $7.35 < \\sigma < 8.75$", "A1", "awrt both"]] }
      ]
    }],
    practice: [
      [1, 5, "The wingspans of a type of moth are Normally distributed with mean 18.5 mm and standard deviation 3.6 mm. A random sample of 40 moths from an island has a mean wingspan of 19.7 mm. Test, at the 5% level, whether the mean wingspan is greater on the island. Assume that the standard deviation is the same.", ["B1: $H_0: \\mu = 18.5$, $H_1: \\mu > 18.5$", "M1: uses $\\mathrm{N}\\left(18.5, \\frac{3.6^2}{40}\\right)$", "A1: $P(\\bar{X} > 19.7) = 0.0175$ (awrt), or $z = 2.108$", "M1: $0.0175 < 0.05$, so reject $H_0$", "A1: there is evidence that the mean wingspan is greater on the island"], { arch: "m.normal-test" }],
      [1, 3, "$X \\sim \\mathrm{N}(25, 4^2)$, and $\\bar{X}$ is the mean of a random sample of 30 observations.", [], { parts: [
        [1, "Write down the distribution of $\\bar{X}$.", ["B1: $\\mathrm{N}\\left(25, \\frac{16}{30}\\right)$"]],
        [2, "Find $P(X > 26)$ and $P(\\bar{X} > 26)$.", ["B1: $P(X > 26) = 0.401$ (awrt)", "B1: $P(\\bar{X} > 26) = 0.0855$ (awrt 0.085)"]]
      ], arch: "m.normal-test" }],
      [2, 6, "The thickness of a sheet of plastic should have mean 1.25 mm. The thickness is Normally distributed with standard deviation 0.08 mm. A random sample of 30 sheets has a mean thickness of 1.219 mm.", [], { parts: [
        [5, "Test, at the 1% level, whether the mean thickness is less than it should be.", ["B1: $H_0: \\mu = 1.25$, $H_1: \\mu < 1.25$", "M1: uses $\\mathrm{N}\\left(1.25, \\frac{0.08^2}{30}\\right)$", "A1: $P(\\bar{X} < 1.219) = 0.0169$ (awrt), or $z = -2.122$", "M1: $0.0169 > 0.01$, so do not reject $H_0$", "A1: there is insufficient evidence that the mean thickness is less than 1.25 mm"]],
        [1, "Find the smallest of the levels 5%, 2.5% and 1% at which the result is significant.", ["B1: 2.5%, as $0.0169 < 0.025$"]]
      ], arch: "m.normal-test" }],
      [2, 7, "The time that a phone app takes to load a map is Normally distributed with mean 240 milliseconds and standard deviation 18 milliseconds. After an update, 12 loading times are recorded.", [], { parts: [
        [4, "Find the critical region for the sample mean, for a test at the 5% level of whether the mean time has changed.", ["B1: $H_0: \\mu = 240$, $H_1: \\mu \\ne 240$ and $z = 1.96$", "M1: $240 \\pm 1.96 \\times \\frac{18}{\\sqrt{12}}$", "A1: $\\bar{X} < 229.8$ (awrt 230)", "A1: $\\bar{X} > 250.2$ (awrt 250)"]],
        [2, "The mean of the 12 times is 250.3 milliseconds. State the conclusion.", ["M1: $250.3 > 250.18$, so it is in the critical region", "A1: there is evidence that the mean loading time has changed"]],
        [1, "The 12 times were recorded one after another on one phone. Explain why this matters.", ["B1: they are not a random sample of loading times (or not independent), so the test may not be valid for other phones and other times"]]
      ], arch: "m.normal-critical" }],
      [2, 4, "A student tests $H_0: \\bar{x} = 85$ against $H_1: \\bar{x} < 85$ for a Normal population with standard deviation 9. A random sample of 16 has mean 81.2. The student finds $P(X < 81.2) = 0.336$ from $\\mathrm{N}(85, 9^2)$ and does not reject $H_0$ at the 5% level.", [], { parts: [
        [2, "Identify two errors in the student's work.", ["B1: the hypotheses should be about the population mean $\\mu$, not $\\bar{x}$", "B1: the distribution of the sample mean, $\\mathrm{N}\\left(85, \\frac{9^2}{16}\\right)$, should be used"]],
        [2, "Find the correct probability and the correct conclusion.", ["B1: 0.0456 (awrt)", "B1: $0.0456 < 0.05$, so reject $H_0$: there is evidence that the population mean is less than 85"]]
      ], arch: "m.normal-test" }],
      [3, 8, "The volume of water, $V$ litres, that a person uses in a shower is modelled by $V \\sim \\mathrm{N}(50, 5.5^2)$. After a campaign, the volumes for a random sample of 60 people have $\\sum v = 2916$.", [], { parts: [
        [6, "Test, at the 5% level, whether the mean volume has changed.", ["B1: $\\bar{v} = \\frac{2916}{60} = 48.6$", "B1: $H_0: \\mu = 50$, $H_1: \\mu \\ne 50$", "M1: uses $\\mathrm{N}\\left(50, \\frac{5.5^2}{60}\\right)$", "A1: $P(\\bar{V} < 48.6) = 0.0243$ (awrt), or $z = -1.972$", "M1: $0.0243 < 0.025$, so reject $H_0$", "A1: there is evidence that the mean volume used in a shower has changed"]],
        [2, "The campaign's organiser says that the test shows that the campaign saves a lot of water. Give two comments on this.", ["B1: the mean has changed by only 1.4 litres (about 3%): significant does not mean large", "B1: the test does not show the cause, e.g. the weather may have changed"]]
      ], arch: "m.normal-test" }],
      [3, 8, "The resting heart rates of adults, in beats per minute, are modelled by $\\mathrm{N}(72, 9^2)$. For a random sample of 36 members of a running club, a test of $H_0: \\mu = 72$ against $H_1: \\mu < 72$ has the critical region $\\bar{X} < 69.53$.", [], { parts: [
        [2, "Verify that the test has a 5% level of significance.", ["M1: $P(\\bar{X} < 69.53)$ with $\\mathrm{N}\\left(72, \\frac{9^2}{36}\\right)$", "A1: 0.0498, which is 5.0% to 2 significant figures"]],
        [3, "The mean for all the members of the club is in fact 68 beats per minute, with the same standard deviation. Find the probability that the test gives evidence of a lower mean.", ["M1: uses $\\mathrm{N}\\left(68, \\frac{9^2}{36}\\right)$", "M1: $P(\\bar{X} < 69.53)$", "A1: 0.846 (awrt)"]],
        [3, "The sample size is changed to 72, with the level still at 5%. Find the new critical region, and state the effect on the probability in the last part.", ["M1: $72 - 1.6449 \\times \\frac{9}{\\sqrt{72}}$", "A1: $\\bar{X} < 70.3$ (awrt)", "B1: it increases: a larger sample is more likely to detect the difference"]]
      ], arch: "m.normal-critical" }],
      [3, 6, "A Normal population has standard deviation 7. A random sample of $n$ observations has mean 52.1, and is used to test $H_0: \\mu = 50$ against $H_1: \\mu \\ne 50$.", [], { parts: [
        [4, "Find the least value of $n$ for which the result is significant at the 5% level.", ["M1: $\\frac{52.1 - 50}{7 / \\sqrt{n}} > 1.96$", "A1: $\\sqrt{n} > 6.533$ (awrt)", "M1: squares: $n > 42.7$", "A1: $n = 43$"]],
        [2, "State, with a reason, whether the result with this value of $n$ would also be significant at the 1% level.", ["M1: $z = 1.967$, compared with 2.5758", "A1: no, as $1.967 < 2.5758$"]]
      ], arch: "m.normal-critical" }]
    ]
  };

})();

/* Kurenai OS — js/data/exams/edexcel-9ma0-p4.js
   Edexcel A-level Mathematics (9MA0) Papers 1 and 2, the full Companion (roadmap
   5.8; invariant 130): Pure 6 and 7: exponentials and logarithms; differentiation (6.1–6.7, 7.1–7.6).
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
  /* Papers 1 and 2 examine the same Pure content: one set of leaves, read by both */
  var P = D["edexcel-9ma0-1"] = D["edexcel-9ma0-1"] || { leaves: {} };
  D["edexcel-9ma0-2"] = D["edexcel-9ma0-2"] || { leaves: P.leaves };
  P.partial = D["edexcel-9ma0-2"].partial = true;
  var L = P.leaves;
  /* a figure in graph coordinates */
  function g(x, y, axes, items, cap, o) { return Object.assign({ x: x, y: y, w: 460, h: 270, axes: axes, items: items, cap: cap }, o || {}); }

  /* ================= 6.1 Exponential functions and their graphs ================= */
  L["6.1"] = {
    archetypes: [{
      id: "m.exp-graphs",
      rules: ["A sketch earns its marks separately: the shape, the $y$-intercept, the asymptote, any $x$-intercept. Put every one on the graph.",
        "The $y$-intercept comes from $x = 0$, so $y = \\mathrm{e}^{ax + b} + c$ cuts the $y$-axis at $\\mathrm{e}^b + c$.",
        "An asymptote is a line: write it as an equation, $y = c$, and draw the curve approaching it without crossing or bending away.",
        "For an $x$-intercept set $y = 0$, isolate the exponential, then take logs. If $\\mathrm{e}^{\\ldots}$ would be negative there is no intercept.",
        "$a > 1$ grows, $0 < a < 1$ decays; $\\left(\\frac{1}{a}\\right)^x = a^{-x}$ is the reflection of $a^x$ in the $y$-axis."],
      traps: [{ text: "Writing the asymptote as \"$c$\" or as \"$x = c$\". It is a horizontal line and needs its equation, $y = c$." },
        { text: "Taking the $y$-intercept of $y = \\mathrm{e}^{2x + 1} - 5$ as $1 - 5 = -4$. At $x = 0$ the power is 1, so it is $\\mathrm{e} - 5$." },
        { text: "Letting the curve touch the asymptote, or curl away from it at the edge of the sketch: the shape mark goes." }],
      variations: [
        { v: "A", t: "Two bases on one set of axes", m: 4,
          q: "(a) On the same axes, sketch the curves $y = 5^x$ and $y = \\left(\\frac15\\right)^x$, showing the coordinates of any points where they meet the axes. **(3)**\n\n(b) State the single transformation that maps one curve onto the other. **(1)**",
          steps: [["$y = 5^x$: increasing, above the $x$-axis everywhere.", "B1", "Base greater than 1: growth, with the $x$-axis as asymptote on the left"],
            ["$y = \\left(\\frac15\\right)^x$: decreasing, above the $x$-axis everywhere.", "B1", "Base between 0 and 1: decay, with the $x$-axis as asymptote on the right"],
            ["Both pass through $(0, 1)$, the only point on either axis.", "B1", "$a^0 = 1$ for every $a > 0$. Mark it once, where the curves cross", g([-2.2, 2.2], [-0.6, 6], { xt: [-1, 1], yt: [1, 5] }, [{ fn: "5^x", from: -2.2, to: 1.11, label: "y = 5ˣ", at: 0.8, pos: "w" }, { fn: "5^(-x)", from: -1.11, to: 2.2, c: "accent2", label: "y = (1/5)ˣ", at: -0.8, pos: "e" }, { pt: [0, 1], label: "(0, 1)", pos: "s" }], "Mirror images in the $y$-axis, crossing at $(0, 1)$.")],
            ["$\\left(\\frac15\\right)^x = 5^{-x}$, so it is a reflection in the $y$-axis.", "B1", "Name the transformation and the line"]],
          trap: "\"Flipped\" is not a transformation. Say reflection, and say in which line." },
        { v: "B", t: "Sketch $y = \\mathrm{e}^{ax + b} + c$ with its asymptote and intercepts", m: 5,
          q: "Sketch the curve with equation $y = \\mathrm{e}^{2x + 1} - 5$. State the equation of the asymptote and give the exact coordinates of the points where the curve meets the axes.",
          steps: [["Shape: an increasing exponential, lying below the $x$-axis on the left and above it on the right.", "B1", "$\\mathrm{e}^{2x + 1}$ grows; $-5$ only moves it down"],
            ["As $x \\to -\\infty$, $\\mathrm{e}^{2x + 1} \\to 0$, so the asymptote is $y = -5$.", "B1", "Must be an equation"],
            ["$x = 0$: $y = \\mathrm{e}^1 - 5$, so the curve crosses the $y$-axis at $(0, \\mathrm{e} - 5)$.", "B1", "About $-2.28$: below the origin, as the sketch must show"],
            ["$y = 0$: $\\mathrm{e}^{2x + 1} = 5 \\Rightarrow 2x + 1 = \\ln 5$", "M1", "Isolate the exponential, then take $\\ln$"],
            ["$x = \\frac12(\\ln 5 - 1)$, so it crosses the $x$-axis at $\\left(\\frac12(\\ln 5 - 1),\\ 0\\right)$.", "A1", "Exact; about $0.305$ helps you place it", g([-3, 1.5], [-6, 7], { xt: [-2, -1, 1], yt: [-5, 5] }, [{ fn: "exp(2*x+1)-5", from: -3, to: 0.73, label: "y = e²ˣ⁺¹ − 5", at: 0.6, pos: "w" }, { hline: -5, c: "accent3", label: "y = −5" }, { pt: [0, -2.28], label: "(0, e − 5)", pos: "e" }, { pt: [0.305, 0], label: "(½(ln 5 − 1), 0)", pos: "se" }], "The curve rises from its asymptote $y = -5$.")]],
          trap: "A \"nice\" intercept is not promised. Leave $\\mathrm{e} - 5$ and $\\frac12(\\ln 5 - 1)$: decimals lose the exact marks." },
        { v: "C", t: "A curve that rises to its asymptote", m: 5,
          q: "The function f is defined by $f(x) = 6 - 2\\mathrm{e}^{-x}$, $x \\in \\mathbb{R}$.\n\n(a) Sketch the graph of $y = f(x)$, showing its asymptote and the exact coordinates of its intercepts. **(4)**\n\n(b) State the range of f. **(1)**",
          steps: [["As $x \\to \\infty$, $\\mathrm{e}^{-x} \\to 0$, so $y \\to 6$ from below: the asymptote is $y = 6$.", "B1", "The $-2\\mathrm{e}^{-x}$ is always negative, so the curve stays under the line"],
            ["Shape: increasing everywhere, steep on the left, levelling off on the right.", "B1", "$-\\mathrm{e}^{-x}$ is $\\mathrm{e}^x$ turned through a half turn"],
            ["$x = 0$: $y = 6 - 2 = 4$, so $(0, 4)$.", "B1", ""],
            ["$y = 0$: $\\mathrm{e}^{-x} = 3 \\Rightarrow x = -\\ln 3$, so $(-\\ln 3, 0)$.", "B1", "$-x = \\ln 3$: watch the sign", g([-1.8, 4.5], [-4, 7.5], { xt: [1, 2, 3, 4], yt: [4] }, [{ fn: "6-2*exp(-x)", from: -1.6, to: 4.4, label: "y = 6 − 2e⁻ˣ", at: 2.2, pos: "s" }, { hline: 6, c: "accent3", label: "y = 6" }, { pt: [0, 4], label: "(0, 4)", pos: "e" }, { pt: [-1.0986, 0], label: "(−ln 3, 0)", pos: "se" }], "Growth towards a ceiling: the shape of every \"limit\" model in 6.7.")],
            ["The range is $f(x) < 6$.", "B1", "Strict: 6 is approached but never reached"]] },
        { v: "D", t: "Count the solutions from a sketch", m: 5,
          q: "(a) On the same axes, sketch the graphs of $y = 3^x$ and $y = 9 - x^2$, showing the coordinates of the points where each graph meets the axes. **(4)**\n\n(b) Hence state, with a reason, the number of real solutions of the equation $3^x + x^2 = 9$. **(1)**",
          steps: [["$y = 3^x$: increasing, above the $x$-axis, which is its asymptote.", "B1", "Shape"],
            ["It passes through $(0, 1)$.", "B1", ""],
            ["$y = 9 - x^2$: a $\\cap$-shaped parabola, symmetrical about the $y$-axis.", "B1", "Shape"],
            ["It passes through $(0, 9)$ and $(\\pm 3, 0)$.", "B1", "All three points", g([-4, 4], [-2.5, 10.5], { xt: [-3, 3], yt: [1, 9] }, [{ fn: "3^x", from: -4, to: 2.14, label: "y = 3ˣ", at: 2.05, pos: "e" }, { fn: "9-x^2", from: -3.35, to: 3.35, c: "accent2", label: "y = 9 − x²", at: -1.6, pos: "nw" }, { pt: [0, 1], label: "(0, 1)", pos: "se" }, { pt: [0, 9], label: "(0, 9)", pos: "ne" }, { pt: [-3, 0], label: "(−3, 0)", pos: "sw" }, { pt: [3, 0], label: "(3, 0)", pos: "se" }], "The curves cross twice, once on each side of the $y$-axis.")],
            ["$3^x + x^2 = 9$ rearranges to $3^x = 9 - x^2$. The graphs meet twice, so there are 2 real solutions.", "B1", "The reason is the number of intersections, so it must be stated"]],
          trap: "\"Hence\" means use the sketch. A list of calculator roots with no mention of intersections does not score." }
      ]
    }, {
      id: "m.exp-constants", title: "Find the constants of an exponential curve from its graph", match: "exponential curve.*(constants|through)",
      rules: ["Read the asymptote first: in $y = A\\mathrm{e}^{kx} + c$ it gives $c$ at once.",
        "Then use the point on the $y$-axis: $\\mathrm{e}^0 = 1$ (and $a^0 = 1$), so it gives $A$.",
        "With $y = ka^x$ and no point on the $y$-axis, divide one equation by the other: $k$ cancels and a power of $a$ is left.",
        "The base of an exponential is positive: say so when you reject a negative root.",
        "\"Exact\" means a log stays in the answer."],
      traps: [{ text: "Using $y = ka^x$ when the asymptote is not the $x$-axis: the constant $c$ has to come off first." },
        { text: "Giving $a = \\pm 3$ from $a^2 = 9$. An exponential needs $a > 0$." }],
      variations: [
        { v: "A", t: "Two points on $y = ka^x$", m: 4,
          q: "The curve with equation $y = ka^x$, where $k$ and $a$ are positive constants, passes through the points $(1, 6)$ and $(3, 54)$. Find the value of $k$ and the value of $a$.",
          steps: [["$6 = ka$ and $54 = ka^3$", "M1", "Both points substituted"],
            ["Divide: $\\dfrac{ka^3}{ka} = \\dfrac{54}{6} \\Rightarrow a^2 = 9$", "M1", "$k$ cancels"],
            ["$a = 3$ (positive, so not $-3$)", "A1", "The base is given as positive"],
            ["$k = \\dfrac63 = 2$", "A1", "Check: $2 \\times 3^3 = 54$"]] },
        { v: "B", t: "Read $y = A\\mathrm{e}^{kx} + c$ from a graph", m: 5,
          q: "The figure shows part of the curve with equation $y = A\\mathrm{e}^{kx} + c$, where $A$, $k$ and $c$ are constants. The curve crosses the $y$-axis at $(0, 5)$ and passes through $(2, -1)$. The line $y = -3$ is an asymptote to the curve. Find the exact values of $A$, $k$ and $c$.",
          fig: g([-1, 5], [-4.5, 9], { xt: [2], yt: [-1, 5] }, [{ fn: "8*exp(-0.693147*x)-3", from: -0.55, to: 5 }, { hline: -3, c: "accent3", label: "y = −3" }, { pt: [0, 5], label: "(0, 5)", pos: "e" }, { pt: [2, -1], label: "(2, −1)", pos: "ne" }], "The curve $y = A\\mathrm{e}^{kx} + c$ and its asymptote."),
          steps: [["The asymptote is $y = -3$, so $c = -3$.", "B1", "$A\\mathrm{e}^{kx} \\to 0$ leaves $c$"],
            ["$(0, 5)$: $5 = A - 3 \\Rightarrow A = 8$", "B1", "$\\mathrm{e}^0 = 1$"],
            ["$(2, -1)$: $-1 = 8\\mathrm{e}^{2k} - 3 \\Rightarrow \\mathrm{e}^{2k} = \\frac14$", "M1", "Substitute, then isolate the exponential"],
            ["$2k = \\ln\\frac14$", "M1", "Logs of both sides"],
            ["$k = \\frac12\\ln\\frac14 = -\\ln 2$", "A1", "Negative, as a falling curve needs. $\\ln\\frac12$ is also accepted"]] },
        { v: "C", t: "A curve of the form $p + q \\times 2^{-x}$", m: 4,
          q: "A curve has equation $y = p + q \\times 2^{-x}$, where $p$ and $q$ are constants. The curve passes through $(0, 7)$ and has asymptote $y = 4$.\n\n(a) Write down the value of $p$ and find the value of $q$. **(2)**\n\n(b) Find the $x$-coordinate of the point on the curve where $y = 4.75$. **(2)**",
          steps: [["$p = 4$", "B1", "$2^{-x} \\to 0$ as $x \\to \\infty$"],
            ["$7 = 4 + q \\Rightarrow q = 3$", "B1", "$2^0 = 1$"],
            ["$4.75 = 4 + 3 \\times 2^{-x} \\Rightarrow 2^{-x} = 0.25$", "M1", "Isolate the power of 2"],
            ["$2^{-x} = 2^{-2} \\Rightarrow x = 2$", "A1", "Same base, so no logs are needed"]] }
      ]
    }],
    practice: [
      [1, 3, "Sketch the curve with equation $y = (0.4)^x$. On your sketch show the coordinates of any point where the curve meets the axes, and state the equation of the asymptote.", ["B1: decreasing curve, wholly above the $x$-axis, getting closer to it on the right", "B1: $(0, 1)$ marked and no other intercept", "B1: asymptote $y = 0$ (accept \"the $x$-axis\")"], { arch: "m.exp-graphs", msFig: g([-2, 4], [-0.6, 6], { xt: [1, 2, 3], yt: [1] }, [{ fn: "0.4^x", from: -1.9, to: 4, label: "y = 0.4ˣ", at: -1.2, pos: "e" }, { pt: [0, 1], label: "(0, 1)", pos: "ne" }], "Base between 0 and 1: decay.") }],
      [1, 2, "The function g is defined by $g(x) = 7 - \\mathrm{e}^x$, $x \\in \\mathbb{R}$. State the equation of the asymptote to the curve $y = g(x)$ and state the range of g.", ["B1: $y = 7$", "B1: $g(x) < 7$ (accept $y < 7$ or $(-\\infty, 7)$; not $\\le$)"], { arch: "m.exp-graphs" }],
      [2, 4, "The curve with equation $y = ka^x$, where $k$ and $a$ are positive constants, passes through the points $(2, 20)$ and $(5, 1280)$. Find the value of $a$ and the value of $k$.", ["M1: forms $20 = ka^2$ and $1280 = ka^5$", "M1: divides to eliminate $k$: $a^3 = 64$", "A1: $a = 4$", "A1: $k = \\frac{20}{16} = 1.25$ oe"], { arch: "m.exp-constants" }],
      [2, 3, "Show that $y = 8^x$ can be written as $y = 2^{nx}$, where $n$ is an integer to be found. Hence describe fully the single transformation that maps the graph of $y = 2^x$ onto the graph of $y = 8^x$.", ["M1: $8^x = (2^3)^x = 2^{3x}$, so $n = 3$", "A1: a stretch parallel to the $x$-axis (accept \"in the $x$ direction\")", "A1: scale factor $\\frac13$"], { arch: "m.exp-graphs" }],
      [2, 6, "The curve $C$ has equation $y = 10 - 4\\mathrm{e}^{\\frac12 x}$", [], { parts: [[4, "Sketch $C$, showing the equation of the asymptote and the exact coordinates of the points where $C$ meets the axes.", ["B1: decreasing curve that falls more and more steeply to the right, level on the left", "B1: asymptote $y = 10$ drawn and labelled with its equation", "B1: $(0, 6)$", "B1: $\\left(2\\ln\\frac52, 0\\right)$ oe, e.g. $\\left(\\ln\\frac{25}{4}, 0\\right)$"], { msFig: g([-5, 4], [-8, 12.5], { xt: [-4, -2, 2], yt: [6] }, [{ fn: "10-4*exp(x/2)", from: -5, to: 2.9, label: "C", at: 2.6, pos: "e" }, { hline: 10, c: "accent3", label: "y = 10" }, { pt: [0, 6], label: "(0, 6)", pos: "ne" }, { pt: [1.8326, 0], label: "(2 ln 5/2, 0)", pos: "ne" }], "$C$ falls away from its asymptote $y = 10$.") }], [2, "The line $y = k$, where $k$ is a constant, meets $C$ at a point whose $x$-coordinate is positive. Find the set of possible values of $k$.", ["M1: uses the value at $x = 0$, $y = 6$, and that $C$ is decreasing", "A1: $k < 6$"]]], arch: "m.exp-graphs" }],
      [3, 7, "The curve $C_1$ has equation $y = \\mathrm{e}^{2x} + 2$. The curve $C_2$ has equation $y = 9\\mathrm{e}^x - 18$. The curves meet at the points $A$ and $B$.", [], { parts: [[4, "Using algebra, find the exact coordinates of $A$ and the exact coordinates of $B$.", ["M1: sets equal and writes as a quadratic in $\\mathrm{e}^x$: $\\mathrm{e}^{2x} - 9\\mathrm{e}^x + 20 = 0$", "A1: $\\mathrm{e}^x = 4$ or $\\mathrm{e}^x = 5$", "M1: takes logs of a positive value and substitutes back for at least one $y$", "A1: $(\\ln 4, 18)$ and $(\\ln 5, 27)$ oe"]], [3, "Show that the gradient of the straight line through $A$ and $B$ is $\\dfrac{9}{\\ln p}$, where $p$ is a rational number to be found.", ["M1: $\\dfrac{27 - 18}{\\ln 5 - \\ln 4}$", "M1: uses the subtraction law, $\\ln 5 - \\ln 4 = \\ln\\frac54$", "A1: $\\dfrac{9}{\\ln\\frac54}$, so $p = \\frac54$"]]], arch: "m.exp-graphs" }],
      [3, 9, "The function f is defined by $f(x) = 3\\mathrm{e}^x - 6$, $x \\in \\mathbb{R}$.", [], { parts: [[4, "Sketch the graph of $y = |f(x)|$, showing the asymptote and the exact coordinates of the points where the graph meets the axes.", ["B1: the part of $y = f(x)$ below the $x$-axis is reflected in it, giving a sharp corner on the $x$-axis and an increasing curve to the right", "B1: asymptote $y = 6$, on the left only", "B1: $(0, 3)$", "B1: $(\\ln 2, 0)$"], { msFig: g([-4, 2.2], [-1.5, 10], { xt: [-3, -2, -1, 1], yt: [3] }, [{ fn: "abs(3*exp(x)-6)", from: -4, to: 1.66, n: 400, label: "y = |f(x)|", at: 1.5, pos: "w" }, { hline: 6, c: "accent3", label: "y = 6" }, { pt: [0, 3], label: "(0, 3)", pos: "sw" }, { pt: [0.6931, 0], label: "(ln 2, 0)", pos: "s" }], "The left part, reflected, levels off at $y = 6$.") }], [3, "Solve the equation $|f(x)| = 3$, giving your answers in exact form.", ["M1: $3\\mathrm{e}^x - 6 = 3$ or $3\\mathrm{e}^x - 6 = -3$", "A1: $x = \\ln 3$", "A1: $x = 0$ (accept $\\ln 1$)"]], [2, "The equation $|f(x)| = k$, where $k$ is a constant, has exactly two distinct real roots. State the range of possible values of $k$.", ["M1: identifies 0 or 6 as a boundary from the sketch", "A1: $0 < k < 6$"]]], arch: "m.exp-graphs" }]
    ]
  };

  /* ================= 6.2 The gradient of e^(kx) ================= */
  L["6.2"] = {
    archetypes: [{
      id: "m.exp-rate", title: "Show that a rate is proportional to the amount, then use it", match: "rate of change can be|proportional to",
      rules: ["$\\dfrac{\\mathrm{d}}{\\mathrm{d}t}\\left(A\\mathrm{e}^{kt}\\right) = kA\\mathrm{e}^{kt}$: the rate is $k$ times the amount. That sentence is why the model fits growth and decay.",
        "To write a rate in terms of the amount: differentiate, then replace $A\\mathrm{e}^{kt}$ using the model itself.",
        "With a constant in the model, $A\\mathrm{e}^{kt}$ is not the whole amount: in $y = c + A\\mathrm{e}^{kt}$ it is $y - c$.",
        "\"Decreasing at 20 per day\" is a rate of $-20$. Put the sign in before you solve.",
        "Asked why an exponential model is suitable: say that the rate of change is proportional to the amount, and show it with the numbers."],
      traps: [{ text: "Substituting a rate into the model as if it were an amount. \"Falling at 20 per day\" goes into the derivative." },
        { text: "Writing $\\dfrac{\\mathrm{d}h}{\\mathrm{d}t} = kh$ for a model with a constant added. Only $A\\mathrm{e}^{kt}$ on its own is proportional to its rate." }],
      variations: [
        { v: "A", t: "Pure decay: the rate in terms of the amount", m: 5,
          q: "The number of visitors, $P$, to a museum's website each day, $t$ days after a television programme, is modelled by $P = 850\\mathrm{e}^{-0.04t}$\n\n(a) Show that $\\dfrac{\\mathrm{d}P}{\\mathrm{d}t} = -0.04P$. **(2)**\n\n(b) Hence find the number of visitors each day when that number is decreasing at a rate of 20 per day. **(2)**\n\n(c) Explain why an exponential model is suitable for a quantity that satisfies the equation in part (a). **(1)**",
          steps: [["$\\dfrac{\\mathrm{d}P}{\\mathrm{d}t} = -0.04 \\times 850\\mathrm{e}^{-0.04t}$", "M1", "Multiply by the coefficient of $t$; the power does not change"],
            ["$850\\mathrm{e}^{-0.04t} = P$, so $\\dfrac{\\mathrm{d}P}{\\mathrm{d}t} = -0.04P$", "A1*", "The replacement must be seen: it is the point of the question"],
            ["Decreasing at 20 per day: $-20 = -0.04P$", "M1", "\"Hence\": use part (a), with the negative sign"],
            ["$P = 500$ visitors a day", "A1", "No need to find $t$"],
            ["The rate of change is proportional to the amount present, which is the property of $A\\mathrm{e}^{kt}$.", "B1", "Both halves: rate, and proportional to the amount"]],
          trap: "Using $P = 20$ answers a different question." },
        { v: "B", t: "Growth to a ceiling: the rate in terms of the gap", m: 5,
          q: "The height, $h$ cm, of a climbing plant $t$ weeks after it is planted is modelled by $h = 90 - 72\\mathrm{e}^{-0.05t}$\n\n(a) Show that $\\dfrac{\\mathrm{d}h}{\\mathrm{d}t} = \\dfrac{90 - h}{20}$ **(3)**\n\n(b) Hence find the rate at which the plant is growing when its height is 50 cm. **(2)**",
          steps: [["$\\dfrac{\\mathrm{d}h}{\\mathrm{d}t} = -72 \\times (-0.05)\\mathrm{e}^{-0.05t} = 3.6\\mathrm{e}^{-0.05t}$", "M1", "The 90 disappears; two minus signs make a plus"],
            ["From the model, $72\\mathrm{e}^{-0.05t} = 90 - h$", "M1", "Rearrange the model for the exponential term"],
            ["$\\dfrac{\\mathrm{d}h}{\\mathrm{d}t} = 0.05(90 - h) = \\dfrac{90 - h}{20}$", "A1*", "$0.05 = \\frac{1}{20}$. The rate is proportional to the distance still to grow"],
            ["$h = 50$: $\\dfrac{\\mathrm{d}h}{\\mathrm{d}t} = \\dfrac{90 - 50}{20}$", "M1", ""],
            ["$= 2$ cm per week", "A1", "Units: height over time"]] },
        { v: "C", t: "Choose the model from measured rates", m: 4,
          q: "A chemist measures the mass, $m$ grams, of a substance that is evaporating and the rate at which the mass is decreasing.\n\n| Mass (g) | 200 | 120 | 50 |\n|---|---|---|---|\n| Rate of decrease (g per hour) | 14 | 8.4 | 3.5 |\n\n(a) Explain why the data support a model of the form $m = A\\mathrm{e}^{-kt}$, and state the value of $k$. **(3)**\n\n(b) Given that the mass was 200 g when $t = 0$, write down a complete equation for the model. **(1)**",
          steps: [["Divide each rate by its mass: $\\dfrac{14}{200}$, $\\dfrac{8.4}{120}$, $\\dfrac{3.5}{50}$", "M1", "Testing \"proportional\" means testing for a constant ratio"],
            ["All three are $0.07$, so the rate of decrease is proportional to the mass.", "A1", "A conclusion, not just three numbers"],
            ["$\\dfrac{\\mathrm{d}m}{\\mathrm{d}t} = -0.07m$ is the property of $m = A\\mathrm{e}^{-kt}$, with $k = 0.07$.", "A1", "Links the proportion to the exponential"],
            ["$m = 200\\mathrm{e}^{-0.07t}$", "B1", "$t = 0$ gives $A$"]] }
      ]
    }, {
      id: "m.exp-tangent", title: "Tangents, normals and turning points of curves in $\\mathrm{e}^{kx}$", match: "gradient of e|tangent to .*e\\^",
      rules: ["$\\dfrac{\\mathrm{d}}{\\mathrm{d}x}\\left(\\mathrm{e}^{kx}\\right) = k\\mathrm{e}^{kx}$, and $\\mathrm{e}^{-x}$ differentiates to $-\\mathrm{e}^{-x}$.",
        "Substitute to simplify: $\\mathrm{e}^{k\\ln a} = a^k$. An exact answer rarely keeps an $\\mathrm{e}$ of a log.",
        "Two exponentials set to zero usually make a quadratic in $\\mathrm{e}^x$.",
        "$\\mathrm{e}^{kx} > 0$ for every $x$: use it to fix the sign of the second derivative, or to say that there is no stationary point.",
        "Normal gradient $= -\\dfrac{1}{m}$."],
      traps: [{ text: "Bringing the power down and lowering it by 1, as for $x^n$: $\\mathrm{e}^{3x}$ does not become $3x\\mathrm{e}^{3x - 1}$." },
        { text: "Leaving $\\mathrm{e}^{2\\ln 3}$ in the answer. It is 9." }],
      variations: [
        { v: "A", t: "The normal where a curve crosses the $y$-axis", m: 5,
          q: "The curve $C$ has equation $y = 5\\mathrm{e}^{-2x} + 3$. The point $P$ is where $C$ crosses the $y$-axis. Find the equation of the normal to $C$ at $P$, giving your answer in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.",
          steps: [["$x = 0$: $y = 5 + 3 = 8$, so $P$ is $(0, 8)$", "B1", ""],
            ["$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = -10\\mathrm{e}^{-2x}$", "M1", "The 3 goes; multiply by $-2$"],
            ["At $P$ the gradient is $-10$, so the normal has gradient $\\dfrac{1}{10}$", "M1", "Negative reciprocal"],
            ["$y - 8 = \\dfrac{1}{10}x$", "A1", ""],
            ["$x - 10y + 80 = 0$", "A1", "Any integer multiple is accepted"]] },
        { v: "B", t: "The tangent that passes through the origin", m: 5,
          q: "The curve $C$ has equation $y = \\mathrm{e}^{3x}$. The tangent to $C$ at the point $P$, with $x$-coordinate $p$, passes through the origin. Find the exact value of $p$ and the exact equation of this tangent.",
          steps: [["$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = 3\\mathrm{e}^{3x}$, so the gradient at $P$ is $3\\mathrm{e}^{3p}$", "B1", "Keep $p$ as a letter"],
            ["Tangent: $y - \\mathrm{e}^{3p} = 3\\mathrm{e}^{3p}(x - p)$", "M1", "A line through $(p, \\mathrm{e}^{3p})$"],
            ["Through $(0, 0)$: $-\\mathrm{e}^{3p} = -3p\\mathrm{e}^{3p}$", "M1", "Or: gradient $OP = \\dfrac{\\mathrm{e}^{3p}}{p}$ equals $3\\mathrm{e}^{3p}$"],
            ["$\\mathrm{e}^{3p} \\neq 0$, so $1 = 3p$ and $p = \\frac13$", "A1", "Divide by $\\mathrm{e}^{3p}$, which is never zero", g([-0.5, 0.85], [-0.8, 7.5], { xt: [0.33], yt: [2.72] }, [{ fn: "exp(3*x)", from: -0.5, to: 0.66, label: "y = e³ˣ", at: 0.6, pos: "w" }, { fn: "3*2.71828*x", from: -0.08, to: 0.85, c: "accent2", label: "tangent", at: 0.7, pos: "se" }, { pt: [0.3333, 2.71828], label: "P(1/3, e)", pos: "nw" }], "Only one tangent to the curve passes through the origin.")],
            ["Gradient $3\\mathrm{e}$: $y = 3\\mathrm{e}x$", "A1", "$3\\mathrm{e}^{3 \\times \\frac13} = 3\\mathrm{e}$"]] },
        { v: "C", t: "A stationary point and its nature", m: 6,
          q: "The curve $C$ has equation $y = 12x - 3\\mathrm{e}^{2x}$\n\n(a) Find, in exact form, the coordinates of the stationary point of $C$. **(4)**\n\n(b) Prove that this stationary point is a maximum. **(2)**",
          steps: [["$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = 12 - 6\\mathrm{e}^{2x}$", "M1", "$-3 \\times 2 = -6$"],
            ["$12 - 6\\mathrm{e}^{2x} = 0 \\Rightarrow \\mathrm{e}^{2x} = 2$", "M1", "Set equal to zero and isolate"],
            ["$x = \\frac12\\ln 2$", "A1", ""],
            ["$y = 6\\ln 2 - 3 \\times 2 = 6\\ln 2 - 6$", "A1", "$\\mathrm{e}^{2x} = 2$ goes straight in"],
            ["$\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2} = -12\\mathrm{e}^{2x}$", "M1", ""],
            ["$\\mathrm{e}^{2x} > 0$ for all $x$, so $\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2} < 0$ and the point is a maximum.", "A1", "Substituting to get $-24$ is also accepted; the conclusion must be written"]] }
      ]
    }],
    practice: [
      [1, 2, "Find the exact gradient of the curve with equation $y = 6\\mathrm{e}^{-\\frac13 x}$ at the point where $x = 3$.", ["M1: $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = -2\\mathrm{e}^{-\\frac13 x}$ (the form $k\\mathrm{e}^{-\\frac13 x}$, $k \\neq 6$)", "A1: $-2\\mathrm{e}^{-1}$ or $-\\dfrac{2}{\\mathrm{e}}$"], { arch: "m.exp-tangent" }],
      [1, 3, "The number of cells in a sample $t$ hours after it is prepared is modelled by $N = 40\\mathrm{e}^{0.6t}$. Show that $\\dfrac{\\mathrm{d}N}{\\mathrm{d}t} = 0.6N$ and find the rate at which the number of cells is increasing when there are 900 cells.", ["M1: $\\dfrac{\\mathrm{d}N}{\\mathrm{d}t} = 24\\mathrm{e}^{0.6t}$", "A1*: $= 0.6 \\times 40\\mathrm{e}^{0.6t} = 0.6N$", "B1: 540 cells per hour"], { arch: "m.exp-rate" }],
      [2, 3, "The rate at which mould spreads on a damp wall is proportional to the area, $A$ cm$^2$, already covered. When $A = 1200$ the area is increasing at 90 cm$^2$ per day. Given that $A = 300$ when $t = 0$, write $A$ in the form $a\\mathrm{e}^{kt}$, where $t$ is the time in days.", ["M1: uses rate $= kA$: $90 = 1200k$", "A1: $k = 0.075$", "A1: $A = 300\\mathrm{e}^{0.075t}$"], { arch: "m.exp-rate" }],
      [2, 5, "The voltage, $V$ volts, across a component $t$ seconds after a switch is opened is modelled by $V = 9\\mathrm{e}^{-0.2t}$", [], { parts: [[2, "Show that the rate of change of $V$ can be written as $kV$, where $k$ is a constant to be found.", ["M1: $\\dfrac{\\mathrm{d}V}{\\mathrm{d}t} = -1.8\\mathrm{e}^{-0.2t}$", "A1: $= -0.2 \\times 9\\mathrm{e}^{-0.2t} = -0.2V$, so $k = -0.2$"]], [3, "Hence find the time at which the voltage is decreasing at a rate of 0.45 volts per second, giving your answer in the form $a\\ln b$, where $a$ and $b$ are integers.", ["B1: $V = 2.25$", "M1: $9\\mathrm{e}^{-0.2t} = 2.25 \\Rightarrow -0.2t = \\ln\\frac14$", "A1: $t = 5\\ln 4$ (accept $10\\ln 2$)"]]], arch: "m.exp-rate" }],
      [2, 5, "The curve $C$ has equation $y = \\mathrm{e}^{2x} + 3\\mathrm{e}^{-x}$. Show that the tangent to $C$ at the point where $x = \\ln 2$ has equation $2y = 13x + p - 13\\ln 2$, where $p$ is an integer to be found.", ["B1: $y = 4 + \\frac32 = \\frac{11}{2}$ at $x = \\ln 2$", "M1: $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = 2\\mathrm{e}^{2x} - 3\\mathrm{e}^{-x}$ (at least one term correct)", "A1: gradient $8 - \\frac32 = \\frac{13}{2}$", "M1: $y - \\frac{11}{2} = \\frac{13}{2}(x - \\ln 2)$, using their gradient and point", "A1: $2y = 13x + 11 - 13\\ln 2$, so $p = 11$"], { arch: "m.exp-tangent" }],
      [3, 8, "The curve $C$ has equation $y = \\mathrm{e}^{-2x}$. The point $P$ lies on $C$ and has $x$-coordinate $a$. The tangent to $C$ at $P$ meets the $x$-axis at the point $Q$. The point $R$ has coordinates $(a, 0)$.", [], { fig: g([-0.6, 2], [-0.35, 2.6], { xt: false, yt: false }, [{ poly: [[0.5, 0], [0.5, 0.3679], [1, 0]], fill: "accent2", alpha: 0.18, c: "accent2" }, { fn: "exp(-2*x)", from: -0.47, to: 2, label: "C", at: -0.3, pos: "e" }, { fn: "0.3679-0.7358*(x-0.5)", from: -0.3, to: 1.15, c: "accent2" }, { pt: [0.5, 0.3679], label: "P", pos: "ne" }, { pt: [1, 0], label: "Q", pos: "s" }, { pt: [0.5, 0], label: "R", pos: "s" }], "The curve $C$, the tangent at $P$ and the triangle $PQR$."), parts: [[4, "Show that the $x$-coordinate of $Q$ is $a + \\dfrac12$ for every value of $a$.", ["B1: gradient at $P$ is $-2\\mathrm{e}^{-2a}$", "M1: tangent $y - \\mathrm{e}^{-2a} = -2\\mathrm{e}^{-2a}(x - a)$", "M1: sets $y = 0$ and divides by $\\mathrm{e}^{-2a}$: $-1 = -2(x - a)$", "A1*: $x = a + \\frac12$ (cso)"]], [4, "Given that the area of triangle $PQR$ is $\\dfrac{1}{36}$, find the exact value of $a$.", ["M1: area $= \\frac12 \\times \\frac12 \\times \\mathrm{e}^{-2a}$", "A1: $\\frac14\\mathrm{e}^{-2a} = \\frac{1}{36} \\Rightarrow \\mathrm{e}^{-2a} = \\frac19$", "M1: takes logs of their equation: $-2a = \\ln\\frac19$", "A1: $a = \\ln 3$"]]], arch: "m.exp-tangent" }],
      [3, 8, "The curve $C$ has equation $y = \\mathrm{e}^{2x} - 10\\mathrm{e}^x + 12x$. Use calculus to find the exact coordinates of each stationary point of $C$ and determine the nature of each one.", ["M1: $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = 2\\mathrm{e}^{2x} - 10\\mathrm{e}^x + 12$", "M1: sets to zero as a quadratic in $\\mathrm{e}^x$: $\\mathrm{e}^{2x} - 5\\mathrm{e}^x + 6 = 0$", "A1: $\\mathrm{e}^x = 2$ or $3$, so $x = \\ln 2$ or $x = \\ln 3$", "M1: substitutes at least one $x$ to find $y$", "A1: $(\\ln 2, 12\\ln 2 - 16)$", "A1: $(\\ln 3, 12\\ln 3 - 21)$", "M1: $\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2} = 4\\mathrm{e}^{2x} - 10\\mathrm{e}^x$ evaluated at both", "A1: $-4 < 0$: maximum at $x = \\ln 2$; $6 > 0$: minimum at $x = \\ln 3$"], { arch: "m.exp-tangent" }]
    ]
  };

  /* ================= 6.3 Logarithms and ln x ================= */
  L["6.3"] = {
    archetypes: [{
      id: "m.log-definition", title: "Use the definition: exponentials and logs undo each other", match: "inverse function.*(ln|e\\^)|ln\\(ax",
      rules: ["$\\log_a x = y$ means $a^y = x$: the log is the power.",
        "Get the exponential (or the log) alone first. Only then apply $\\ln$ (or $\\mathrm{e}$) to both sides.",
        "$\\mathrm{e}^{ax + b} = p$ needs $p > 0$; $\\ln(ax + b) = q$ needs $ax + b > 0$, which $\\mathrm{e}^q$ gives you automatically.",
        "For an inverse function, swap the roles of $x$ and $y$; the domain of $f^{-1}$ is the range of f.",
        "Leave logs and powers of $\\mathrm{e}$ in exact answers."],
      traps: [{ text: "Taking $\\ln$ term by term: from $9 - 2\\mathrm{e}^{0.4x} = 1$, \"$\\ln 9 - 2(0.4x) = \\ln 1$\" is wrong. There is no law for the log of a sum." },
        { text: "Turning $\\log_a 125 = \\frac32$ into $125^{\\frac32} = a$. The base carries the power: $a^{\\frac32} = 125$." }],
      variations: [
        { v: "A", t: "Solve $\\mathrm{e}^{ax + b} = p$ and $\\ln(ax + b) = q$", m: 4,
          q: "Find the exact solution of each equation.\n\n(i) $\\mathrm{e}^{4x - 3} = 11$ **(2)**\n\n(ii) $\\ln(5 - 2x) = -1$ **(2)**",
          steps: [["(i) $4x - 3 = \\ln 11$", "M1", "$\\ln$ undoes $\\mathrm{e}$"],
            ["$x = \\frac14(3 + \\ln 11)$", "A1", "Not $\\frac{3}{4}\\ln 11$: the 3 is added"],
            ["(ii) $5 - 2x = \\mathrm{e}^{-1}$", "M1", "$\\mathrm{e}$ undoes $\\ln$"],
            ["$x = \\frac12\\left(5 - \\mathrm{e}^{-1}\\right)$", "A1", "Valid: $5 - 2x = \\mathrm{e}^{-1}$ is positive"]] },
        { v: "B", t: "Isolate the exponential first", m: 3,
          q: "Solve the equation $9 - 2\\mathrm{e}^{0.4x} = 1$, giving your answer in the form $k\\ln 2$, where $k$ is an integer.",
          steps: [["$2\\mathrm{e}^{0.4x} = 8 \\Rightarrow \\mathrm{e}^{0.4x} = 4$", "M1", "Alone first: subtract, then divide by 2"],
            ["$0.4x = \\ln 4 \\Rightarrow x = 2.5\\ln 4$", "M1", "Then logs"],
            ["$x = 5\\ln 2$", "A1", "$\\ln 4 = 2\\ln 2$, so $k = 5$"]],
          trap: "$\\ln(2\\mathrm{e}^{0.4x})$ is not $2 \\times 0.4x$. Divide by the 2 before you take logs." },
        { v: "C", t: "Find the base", m: 3,
          q: "Given that $\\log_a 125 = \\dfrac32$, where $a$ is a positive constant, find the value of $a$. Hence find the value of $\\log_a 5$.",
          steps: [["$a^{\\frac32} = 125$", "M1", "The definition, base first"],
            ["$a = 125^{\\frac23} = 25$", "A1", "Cube root, then square"],
            ["$\\log_{25} 5 = \\frac12$", "B1", "$25^{\\frac12} = 5$"]] },
        { v: "D", t: "The inverse of a function with a log in it", m: 5,
          q: "The function f is defined by $f(x) = 4 + \\ln(3x - 1)$, $x > \\dfrac13$\n\n(a) Find $f^{-1}(x)$. **(3)**\n\n(b) State the domain and the range of $f^{-1}$. **(2)**",
          steps: [["$y = 4 + \\ln(3x - 1) \\Rightarrow \\ln(3x - 1) = y - 4$", "M1", "Isolate the log"],
            ["$3x - 1 = \\mathrm{e}^{y - 4}$", "M1", "Undo it"],
            ["$f^{-1}(x) = \\frac13\\left(\\mathrm{e}^{x - 4} + 1\\right)$", "A1", "In terms of $x$"],
            ["Domain: $x \\in \\mathbb{R}$", "B1", "$\\ln$ takes every real value, so the range of f is all of $\\mathbb{R}$"],
            ["Range: $f^{-1}(x) > \\frac13$", "B1", "The domain of f"]] }
      ]
    }, {
      id: "m.ln-graph", title: "Sketch or read a graph of $y = \\ln x$ after a transformation", match: "sketch.*ln|graph.*ln",
      rules: ["$y = \\ln x$ passes through $(1, 0)$, exists only for $x > 0$ and has the $y$-axis, $x = 0$, as its asymptote.",
        "The asymptote of $y = \\ln(ax + b)$ is where $ax + b = 0$: a vertical line, $x = -\\dfrac{b}{a}$.",
        "The $x$-intercept is where the bracket equals 1, because $\\ln 1 = 0$.",
        "$y = \\ln x$ and $y = \\mathrm{e}^x$ are inverse functions: reflections of each other in the line $y = x$.",
        "The curve never levels off. It keeps rising, slowly, with no upper limit."],
      traps: [{ text: "Giving a log graph a horizontal asymptote. $\\ln x$ has no greatest value." },
        { text: "Setting the bracket equal to 0 for the $x$-intercept. That is the asymptote; the intercept needs the bracket to be 1." }],
      variations: [
        { v: "A", t: "Sketch $y = \\ln(ax + b)$", m: 4,
          q: "Sketch the curve with equation $y = \\ln(2x + 6)$. State the equation of the asymptote and the exact coordinates of the points where the curve meets the axes.",
          steps: [["Shape: increasing, steep near its asymptote, then rising more and more slowly.", "B1", "A log curve, only to the right of the asymptote"],
            ["$2x + 6 = 0$: asymptote $x = -3$", "B1", "The bracket must be positive"],
            ["$2x + 6 = 1$: crosses the $x$-axis at $\\left(-\\frac52, 0\\right)$", "B1", "$\\ln 1 = 0$"],
            ["$x = 0$: crosses the $y$-axis at $(0, \\ln 6)$", "B1", "About $1.79$", g([-4.2, 5], [-3.2, 3.6], { xt: [-3, 2, 4], yt: [2] }, [{ fn: "ln(2*x+6)", from: -2.98, to: 5, label: "y = ln(2x + 6)", at: 3.4, pos: "s" }, { vline: -3, c: "accent3", label: "x = −3" }, { pt: [-2.5, 0], label: "(−5/2, 0)", pos: "se" }, { pt: [0, 1.7918], label: "(0, ln 6)", pos: "nw" }], "The curve exists only for $x > -3$.")]] },
        { v: "B", t: "Find the constants from a graph", m: 4,
          q: "The figure shows the curve with equation $y = p + \\ln(x + q)$, where $p$ and $q$ are constants. The curve has asymptote $x = -4$ and passes through the point $(-3, 2)$.\n\n(a) Find the value of $p$ and the value of $q$. **(2)**\n\n(b) Find the exact coordinates of the point where the curve crosses the $x$-axis. **(2)**",
          fig: g([-5.2, 4], [-2.2, 5], { xt: [-3, 2], yt: [2] }, [{ fn: "2+ln(x+4)", from: -3.985, to: 4 }, { vline: -4, c: "accent3", label: "x = −4" }, { pt: [-3, 2], label: "(−3, 2)", pos: "e" }], "The curve $y = p + \\ln(x + q)$ and its asymptote."),
          steps: [["Asymptote $x = -4$, so $x + q = 0$ there: $q = 4$", "B1", "The bracket is zero at the asymptote"],
            ["$(-3, 2)$: $2 = p + \\ln 1$, so $p = 2$", "B1", "$\\ln 1 = 0$"],
            ["$2 + \\ln(x + 4) = 0 \\Rightarrow x + 4 = \\mathrm{e}^{-2}$", "M1", "Isolate, then undo"],
            ["$\\left(\\mathrm{e}^{-2} - 4,\\ 0\\right)$", "A1", "About $-3.86$, just to the right of the asymptote"]] },
        { v: "C", t: "The modulus of a log", m: 6,
          q: "(a) Sketch the graph of $y = |\\ln(x - 2)|$, $x > 2$, showing the asymptote and the point where the graph meets the $x$-axis. **(3)**\n\n(b) Find the exact solutions of the equation $|\\ln(x - 2)| = 1$ **(3)**",
          steps: [["For $x \\geq 3$ the graph is $y = \\ln(x - 2)$, rising slowly.", "B1", "$\\ln(x - 2) \\geq 0$ there"],
            ["For $2 < x < 3$ the negative part is reflected in the $x$-axis: it falls steeply to the axis.", "B1", "The graph never goes below the $x$-axis"],
            ["Asymptote $x = 2$; meets the $x$-axis at $(3, 0)$, at a sharp point.", "B1", "Both labelled", g([1, 8.5], [-0.8, 3.4], { xt: [3, 4, 5, 6, 7, 8], yt: [1, 2, 3] }, [{ fn: "abs(ln(x-2))", from: 2.04, to: 8.5, n: 500, label: "y = |ln(x − 2)|", at: 6.6, pos: "s" }, { vline: 2, c: "accent3", label: "x = 2" }, { pt: [3, 0], label: "(3, 0)", pos: "s" }], "Zero at $x = 3$, positive everywhere else.")],
            ["$\\ln(x - 2) = 1$ or $\\ln(x - 2) = -1$", "M1", "Both cases"],
            ["$x = 2 + \\mathrm{e}$", "A1", ""],
            ["$x = 2 + \\mathrm{e}^{-1}$", "A1", "Both are greater than 2, so both are kept"]] }
      ]
    }],
    practice: [
      [1, 3, "Find the exact solution of the equation $3\\mathrm{e}^{2x} - 4 = 17$", ["M1: isolates the exponential: $\\mathrm{e}^{2x} = 7$", "M1: $2x = \\ln 7$", "A1: $x = \\frac12\\ln 7$ oe"], { arch: "m.log-definition" }],
      [1, 4, "Without using a calculator, find the value of $x$ in each case: (i) $\\log_4 x = -\\dfrac32$ (ii) $\\log_x 49 = \\dfrac23$, $x > 0$", ["M1: $x = 4^{-\\frac32}$", "A1: $x = \\frac18$", "M1: $x^{\\frac23} = 49$, so $x = 49^{\\frac32}$", "A1: $x = 343$"], { arch: "m.log-definition" }],
      [2, 3, "The function f is defined by $f(x) = \\mathrm{e}^{2x} - 5$, $x \\in \\mathbb{R}$. Find $f^{-1}(x)$ and state its domain.", ["M1: $y + 5 = \\mathrm{e}^{2x}$ and takes logs", "A1: $f^{-1}(x) = \\frac12\\ln(x + 5)$", "B1: domain $x > -5$"], { arch: "m.log-definition" }],
      [2, 7, "The curve $C$ has equation $y = \\ln(3x - 6)$, $x > k$, where $k$ is a constant.", [], { parts: [[3, "Sketch $C$, showing the asymptote and the exact coordinates of the point where $C$ meets the $x$-axis. State the least possible value of $k$.", ["B1: increasing log curve lying wholly to the right of its asymptote", "B1: crosses the $x$-axis at $\\left(\\frac73, 0\\right)$", "B1: asymptote $x = 2$, so $k = 2$"], { msFig: g([1, 9], [-3, 3.6], { xt: [4, 6, 8], yt: [2] }, [{ fn: "ln(3*x-6)", from: 2.02, to: 9, label: "C", at: 7, pos: "s" }, { vline: 2, c: "accent3", label: "x = 2" }, { pt: [2.3333, 0], label: "(7/3, 0)", pos: "se" }], "A log curve starting from the line $x = 2$.") }], [2, "Find the exact $x$-coordinate of the point where $C$ meets the line $y = 2$", ["M1: $3x - 6 = \\mathrm{e}^2$", "A1: $x = \\frac13\\left(\\mathrm{e}^2 + 6\\right)$ oe"]], [2, "The graph of $y = \\ln x$ is mapped onto $C$ by a single translation. Find the vector that describes this translation, giving exact components.", ["M1: $\\ln(3x - 6) = \\ln 3 + \\ln(x - 2)$", "A1: $\\begin{pmatrix} 2 \\\\ \\ln 3 \\end{pmatrix}$"]]], arch: "m.ln-graph" }],
      [2, 4, "The figure shows the curve with equation $y = a\\ln(x + b)$, where $a$ and $b$ are constants. The line $x = -2$ is an asymptote to the curve, and the curve crosses the $y$-axis at $(0, \\ln 8)$. Find the value of $a$ and the value of $b$, and show that the curve passes through the point $(14, k\\ln 2)$, where $k$ is an integer to be found.", ["B1: $b = 2$", "M1: $a\\ln 2 = \\ln 8 = 3\\ln 2$", "A1: $a = 3$", "A1: $3\\ln 16 = 12\\ln 2$, so $k = 12$"], { arch: "m.ln-graph", fig: g([-3.2, 8], [-4, 8], { xt: [2, 4, 6], yt: [4] }, [{ fn: "3*ln(x+2)", from: -1.75, to: 8 }, { vline: -2, c: "accent3", label: "x = −2" }, { pt: [0, 2.0794], label: "(0, ln 8)", pos: "se" }], "The curve $y = a\\ln(x + b)$.") }],
      [3, 8, "The functions f and g are defined by $f(x) = \\ln(x + 3)$, $x > -3$, and $g(x) = \\mathrm{e}^{2x} - 1$, $x \\in \\mathbb{R}$.", [], { parts: [[2, "Show that $\\mathrm{gf}(x) = (x + 3)^2 - 1$ for $x > -3$.", ["M1: substitutes f into g: $\\mathrm{e}^{2\\ln(x + 3)} - 1$", "A1*: uses the power law, $2\\ln(x + 3) = \\ln(x + 3)^2$, to reach the given result"]], [3, "Solve the equation $\\mathrm{gf}(x) = 24$, giving a reason for rejecting any value.", ["M1: $x + 3 = \\pm 5$", "A1: $x = 2$", "B1: rejects $x = -8$ because it is outside the domain $x > -3$ of f"]], [3, "Find the exact solution of the equation $\\mathrm{fg}(x) = \\ln 11$", ["M1: $\\ln\\left(\\mathrm{e}^{2x} + 2\\right) = \\ln 11$", "M1: $\\mathrm{e}^{2x} = 9$", "A1: $x = \\ln 3$ (accept $\\frac12\\ln 9$)"]]], arch: "m.log-definition" }],
      [3, 5, "The points $A$ and $B$ lie on the curve with equation $y = \\ln x$. The $y$-coordinate of $A$ is $k$ and the $y$-coordinate of $B$ is $k + 1$, where $k$ is a constant. The gradient of the line $AB$ is $\\dfrac{1}{\\mathrm{e}^4 - \\mathrm{e}^3}$. Find the value of $k$ and the exact $y$-coordinate of the point where the line $AB$ meets the $y$-axis.", ["M1: $A\\left(\\mathrm{e}^k, k\\right)$ and $B\\left(\\mathrm{e}^{k + 1}, k + 1\\right)$", "M1: gradient $\\dfrac{1}{\\mathrm{e}^{k + 1} - \\mathrm{e}^k}$, compared with the given one", "A1: $k = 3$", "M1: $y - 3 = \\dfrac{1}{\\mathrm{e}^4 - \\mathrm{e}^3}\\left(x - \\mathrm{e}^3\\right)$ with $x = 0$", "A1: $3 - \\dfrac{1}{\\mathrm{e} - 1}$ oe"], { arch: "m.log-definition" }]
    ]
  };

  /* ================= 6.4 The laws of logarithms ================= */
  L["6.4"] = {
    archetypes: [{
      id: "m.log-laws",
      rules: ["Coefficients go in first, as powers: $2\\log 6 = \\log 6^2$. Then add means multiply, subtract means divide.",
        "Write a plain number as a log to the same base: $3 = \\log_2 8$, $2 = \\log_3 9$.",
        "To express a log in terms of given logs, factorise the number or the expression inside it first.",
        "One log equal to a number: use the definition, $\\log_a P = c \\Rightarrow P = a^c$. One log equal to one log: $P = Q$.",
        "Show each law on its own line. These questions are marked on the working, not only on the last line."],
      traps: [{ text: "$\\log(x + y)$ does not split. Only a product, a quotient or a power inside the log does." },
        { text: "$\\frac{\\log 25}{\\log 5}$ is not $\\log 5$. The subtraction law is about $\\log 25 - \\log 5$." },
        { text: "Combining before the coefficient is dealt with: $2\\log 6 - \\log 9$ is not $2\\log\\frac69$." }],
      variations: [
        { v: "A", t: "Write as a single logarithm and evaluate", m: 3,
          q: "Without using a calculator, show that $2\\log_{10} 6 - \\log_{10} 9 + \\log_{10} 25$ is an integer, and state its value.",
          steps: [["$2\\log_{10} 6 = \\log_{10} 36$", "M1", "Power law first"],
            ["$\\log_{10}\\dfrac{36 \\times 25}{9} = \\log_{10} 100$", "M1", "Subtract: divide. Add: multiply"],
            ["$= 2$", "A1", "$10^2 = 100$"]] },
        { v: "B", t: "Express in terms of $p$ and $q$", m: 6,
          q: "Given that $p = \\ln 2$ and $q = \\ln 3$, express in terms of $p$ and $q$\n\n(i) $\\ln 54$ **(2)**\n\n(ii) $\\ln\\sqrt{\\dfrac89}$ **(2)**\n\n(iii) $\\ln\\left(6\\mathrm{e}^2\\right)$ **(2)**",
          steps: [["(i) $54 = 2 \\times 3^3$, so $\\ln 54 = \\ln 2 + \\ln 3^3$", "M1", "Prime factors first"],
            ["$= p + 3q$", "A1", ""],
            ["(ii) $\\frac12\\ln\\dfrac{2^3}{3^2} = \\frac12\\left(\\ln 2^3 - \\ln 3^2\\right)$", "M1", "The square root is a power of $\\frac12$ on everything"],
            ["$= \\frac32 p - q$", "A1", ""],
            ["(iii) $\\ln 6 + \\ln\\mathrm{e}^2$", "M1", "A product: add"],
            ["$= p + q + 2$", "A1", "$\\ln\\mathrm{e}^2 = 2$"]] },
        { v: "C", t: "Solve: a difference of logs equals a number", m: 4,
          q: "Solve the equation $\\log_2(3x + 4) - \\log_2(x - 2) = 4$",
          steps: [["$\\log_2\\dfrac{3x + 4}{x - 2} = 4$", "M1", "Subtraction law"],
            ["$\\dfrac{3x + 4}{x - 2} = 2^4$", "M1", "Definition: 2 to the power 4, not $4^2$ from habit (here they agree) and not $2 \\times 4$"],
            ["$3x + 4 = 16x - 32$", "A1", "Multiply out"],
            ["$x = \\dfrac{36}{13}$", "A1", "Valid: $x > 2$, so both logs exist"]] },
        { v: "D", t: "Remove the logs from a relationship", m: 4,
          q: "Given that $2\\log_3 y - \\log_3 x = 4$, where $x > 0$ and $y > 0$, find $y$ in terms of $x$, giving your answer in its simplest form.",
          steps: [["$\\log_3 y^2 - \\log_3 x = 4$", "M1", "Power law"],
            ["$\\log_3\\dfrac{y^2}{x} = 4$", "M1", "Subtraction law"],
            ["$\\dfrac{y^2}{x} = 3^4 = 81$", "A1", "Definition"],
            ["$y = 9\\sqrt{x}$", "A1", "Positive root only, because $y > 0$"]] },
        { v: "E", t: "Two different bases", m: 4,
          q: "Solve the equation $\\log_2 x + \\log_4 x = 6$",
          steps: [["$\\log_4 x = \\dfrac{\\log_2 x}{\\log_2 4}$", "M1", "Change of base, to the smaller base"],
            ["$= \\frac12\\log_2 x$", "A1", "$\\log_2 4 = 2$"],
            ["$\\frac32\\log_2 x = 6 \\Rightarrow \\log_2 x = 4$", "M1", "Collect like terms"],
            ["$x = 16$", "A1", "Check: $4 + 2 = 6$"]] },
        { v: "F", t: "Prove a law from the definition", m: 3,
          q: "Given that $a$, $x$ and $y$ are positive and $a \\neq 1$, use the definition of a logarithm to prove that $\\log_a x + \\log_a y = \\log_a(xy)$.",
          steps: [["Let $m = \\log_a x$ and $n = \\log_a y$, so $x = a^m$ and $y = a^n$.", "M1", "Turn both logs into powers"],
            ["$xy = a^m \\times a^n = a^{m + n}$", "M1", "The index law does the work"],
            ["So $\\log_a(xy) = m + n = \\log_a x + \\log_a y$", "A1*", "Back to logs, with a finished sentence"]],
          trap: "Starting with the law you are asked to prove earns nothing." }
      ]
    }, {
      id: "m.log-errors",
      rules: ["Solve in the order: combine, remove the logs, solve the polynomial, then test every root in the original equation.",
        "A root is rejected because it makes the inside of a log zero or negative. Write which log and what value.",
        "A negative root is not automatically wrong, and a positive one is not automatically right. Substitute.",
        "To criticise working, quote the line, say what was done and say what should have been done."],
      traps: [{ text: "Rejecting a root with only \"$x$ can't be negative\". The reason has to be about the inside of a log." },
        { text: "Testing the root in the quadratic. Both roots satisfy that; the original log equation is what counts." },
        { text: "Dropping a root too early: dividing by $x$ or taking only one square root before the check." }],
      variations: [
        { v: "A", t: "Show the quadratic, then say which root fails", m: 5,
          q: "(a) Given that $\\log_3(x - 2) + \\log_3(x + 4) = 3$, show that $x^2 + 2x - 35 = 0$. **(3)**\n\n(b) Hence solve the equation $\\log_3(x - 2) + \\log_3(x + 4) = 3$, giving a reason for rejecting any value. **(2)**",
          steps: [["$\\log_3(x - 2)(x + 4) = 3$", "M1", "Addition law"],
            ["$(x - 2)(x + 4) = 3^3$", "M1", "$27$, not 9"],
            ["$x^2 + 2x - 8 = 27 \\Rightarrow x^2 + 2x - 35 = 0$", "A1*", "Every line shown: the answer was given"],
            ["$(x + 7)(x - 5) = 0 \\Rightarrow x = -7$ or $x = 5$", "M1", ""],
            ["$x = -7$ gives $\\log_3(-9)$, which does not exist. So $x = 5$ only.", "A1", "The reason and the final answer, together"]] },
        { v: "B", t: "Find the student's errors", m: 6,
          q: "A student is asked to solve $\\log_6 x + \\log_6(x + 5) = 2$. The student writes\n\n$\\log_6(2x + 5) = 2$ (line 1)\n\n$2x + 5 = 12$ (line 2)\n\n$x = 3.5$ (line 3)\n\n(a) Identify the two errors made by the student. **(2)**\n\n(b) Solve the equation correctly. **(4)**",
          steps: [["Line 1: the student added $x$ and $x + 5$. The addition law multiplies: $\\log_6 x(x + 5)$.", "B1", "Say what is wrong and what it should be"],
            ["Line 2: $\\log_6 N = 2$ means $N = 6^2 = 36$, not $6 \\times 2 = 12$.", "B1", ""],
            ["$x(x + 5) = 36$", "M1", "Both errors put right"],
            ["$x^2 + 5x - 36 = 0 \\Rightarrow (x + 9)(x - 4) = 0$", "M1", ""],
            ["$x = 4$ or $x = -9$", "A1", ""],
            ["$x = -9$ makes $\\log_6 x$ undefined, so $x = 4$.", "A1", "Check: $\\log_6 4 + \\log_6 9 = \\log_6 36 = 2$"]],
          trap: "\"The answer is wrong\" is not an error. Point to a step." },
        { v: "C", t: "When the negative root is the right one", m: 5,
          q: "Solve the equation $2\\log_3(1 - x) = \\log_3(7 - x)$, giving a reason for rejecting any value.",
          steps: [["$\\log_3(1 - x)^2 = \\log_3(7 - x)$", "M1", "Power law"],
            ["$(1 - x)^2 = 7 - x$", "M1", "Single logs, same base: the insides are equal"],
            ["$x^2 - x - 6 = 0 \\Rightarrow x = 3$ or $x = -2$", "A1", ""],
            ["$x = 3$: $\\log_3(1 - 3) = \\log_3(-2)$ does not exist, so reject 3.", "B1", "The positive root fails"],
            ["$x = -2$: both sides equal $\\log_3 9 = 2$. So $x = -2$.", "A1", "The negative root works"]],
          trap: "Most rejected roots are negative, so candidates reject the negative one by habit. Substitute instead." },
        { v: "D", t: "A restriction on a constant", m: 4,
          q: "Given that $\\log_2 x - \\log_2(x - k) = 3$, where $k$ is a constant,\n\n(a) find $x$ in terms of $k$. **(3)**\n\n(b) State, with a reason, the set of values of $k$ for which the equation has a solution. **(1)**",
          steps: [["$\\log_2\\dfrac{x}{x - k} = 3$", "M1", ""],
            ["$x = 8(x - k)$", "M1", "$2^3 = 8$"],
            ["$x = \\dfrac{8k}{7}$", "A1", "$7x = 8k$"],
            ["$k > 0$: then $x = \\frac{8k}{7}$ and $x - k = \\frac{k}{7}$ are both positive, as the two logs need.", "B1", "Set of values and reason"]] }
      ]
    }],
    practice: [
      [1, 3, "Write $3\\log_a 2 + \\log_a 5 - \\dfrac12\\log_a 16$ as a single logarithm in its simplest form.", ["M1: uses the power law at least once: $\\log_a 8$ or $\\log_a 4$", "M1: uses the addition or subtraction law correctly", "A1: $\\log_a 10$"], { arch: "m.log-laws" }],
      [1, 2, "Without using a calculator, find the value of $\\log_6 4 + 2\\log_6 3$", ["M1: $\\log_6(4 \\times 9)$", "A1: 2"], { arch: "m.log-laws" }],
      [2, 3, "Solve the equation $\\log_2(7x + 2) = 3 + \\log_2(x - 1)$", ["M1: $\\log_2\\dfrac{7x + 2}{x - 1} = 3$ or writes 3 as $\\log_2 8$", "M1: removes the logs correctly: $7x + 2 = 8(x - 1)$", "A1: $x = 10$"], { arch: "m.log-laws" }],
      [2, 8, "Given that $u = \\log_3 x$, where $x > 0$,", [], { parts: [[2, "find $\\log_3\\left(9x^2\\right)$ in terms of $u$,", ["M1: $\\log_3 9 + \\log_3 x^2$", "A1: $2 + 2u$"]], [2, "find $\\log_3\\left(\\dfrac{\\sqrt{x}}{27}\\right)$ in terms of $u$.", ["M1: $\\log_3 x^{\\frac12} - \\log_3 27$", "A1: $\\frac12 u - 3$"]], [4, "Hence, or otherwise, solve the equation $\\log_3\\left(9x^2\\right) + \\log_3\\left(\\dfrac{\\sqrt{x}}{27}\\right) = 4$", ["M1: $2 + 2u + \\frac12 u - 3 = 4$, using their expressions", "A1: $u = 2$", "M1: $x = 3^u$", "A1: $x = 9$"]]], arch: "m.log-laws" }],
      [2, 5, "A student attempts to solve $\\log_5(2x + 15) = 2\\log_5 x$ and writes: \"$\\log_5 2x + \\log_5 15 = \\log_5 x^2$, so $30x = x^2$, so $x = 30$.\"", [], { parts: [[1, "Identify the error in the student's working.", ["B1: $\\log_5(2x + 15)$ is not $\\log_5 2x + \\log_5 15$; the log of a sum cannot be split (accept: the addition law gives $\\log_5 30x$, not $\\log_5(2x + 15)$)"]], [4, "Solve the equation correctly, giving a reason for rejecting any value.", ["M1: $2x + 15 = x^2$", "M1: $(x - 5)(x + 3) = 0$", "A1: $x = 5$ or $x = -3$", "A1: $x = 5$ only, because $\\log_5 x$ is not defined for $x = -3$"]]], arch: "m.log-errors" }],
      [2, 5, "Solve the simultaneous equations $\\log_2(xy) = 5$ and $\\log_2 x - 2\\log_2 y = -1$", ["M1: $\\log_2 x + \\log_2 y = 5$", "M1: eliminates one of $\\log_2 x$, $\\log_2 y$: $3\\log_2 y = 6$", "A1: $\\log_2 y = 2$ and $\\log_2 x = 3$", "M1: $x = 2^3$ or $y = 2^2$", "A1: $x = 8$, $y = 4$"], { arch: "m.log-laws" }],
      [3, 8, "$\\ln x + \\ln\\left(x^2 - 7\\right) = \\ln 6$", [], { parts: [[2, "Show that $x^3 - 7x - 6 = 0$", ["M1: uses the addition law: $\\ln x\\left(x^2 - 7\\right) = \\ln 6$", "A1*: $x^3 - 7x = 6 \\Rightarrow x^3 - 7x - 6 = 0$"]], [4, "Use the factor theorem to show that $(x + 1)$ is a factor of $x^3 - 7x - 6$, and hence factorise $x^3 - 7x - 6$ completely.", ["M1: substitutes $x = -1$: $-1 + 7 - 6$", "A1: $= 0$, so $(x + 1)$ is a factor (conclusion needed)", "M1: divides to reach $(x + 1)\\left(x^2 - x - 6\\right)$", "A1: $(x + 1)(x + 2)(x - 3)$"]], [2, "Hence show that the equation $\\ln x + \\ln\\left(x^2 - 7\\right) = \\ln 6$ has exactly one real solution.", ["B1: the possible values are $-2$, $-1$ and 3, and $\\ln x$ is not defined for $x = -2$ or $x = -1$", "B1: $x = 3$ gives $x^2 - 7 = 2 > 0$, so both logs exist and $x = 3$ is the only solution"]]], arch: "m.log-errors" }],
      [3, 6, "The first three terms of a sequence are $\\ln 3$, $\\ln 6$ and $\\ln 12$. Each term after the first is found by doubling the number inside the logarithm.", [], { parts: [[2, "Show that the sequence is arithmetic.", ["M1: finds $u_{n + 1} - u_n$ for general terms: $\\ln\\left(3 \\times 2^n\\right) - \\ln\\left(3 \\times 2^{n - 1}\\right)$", "A1: $= \\ln 2$, which is constant (does not depend on $n$), so the sequence is arithmetic"]], [4, "Find the sum of the first 20 terms, giving your answer in the form $a\\ln 3 + b\\ln 2$, where $a$ and $b$ are integers.", ["M1: uses $S_n = \\frac{n}{2}\\left(2a + (n - 1)d\\right)$ with $n = 20$", "A1: $10(2\\ln 3 + 19\\ln 2)$", "M1: multiplies out into the required form", "A1: $20\\ln 3 + 190\\ln 2$"]]], arch: "m.log-laws" }]
    ]
  };

  /* ================= 6.5 Solving a^x = b ================= */
  L["6.5"] = {
    archetypes: [{
      id: "m.take-logs", title: "Solve an equation or inequality with the unknown in the power", match: "4\\^\\{3p|3\\^x = 7",
      rules: ["Isolate the power, take logs of both sides, bring the power down, then rearrange.",
        "Any base works, as long as it is the same on both sides. $\\ln$ or $\\log_{10}$ is quickest.",
        "Keep the power in brackets when it comes down: $(2x + 1)\\ln 7$.",
        "Unknown in both powers: expand, collect the $x$ terms on one side and factorise.",
        "In an inequality, dividing by the log of a number less than 1 reverses the sign, because that log is negative."],
      traps: [{ text: "$6 \\times 1.5^x = 9^x$. The 6 is not part of the base: divide by it first." },
        { text: "Rounding a log in the middle. Keep it in the calculator and round once, at the end." },
        { text: "Rounding the wrong way for \"the least number of years\". The inequality decides, not the nearest whole number." }],
      variations: [
        { v: "A", t: "A linear expression in the power", m: 3,
          q: "Solve the equation $7^{2x + 1} = 50$, giving your answer to 3 significant figures.",
          steps: [["$(2x + 1)\\ln 7 = \\ln 50$", "M1", "Logs of both sides; the whole power comes down"],
            ["$2x + 1 = \\dfrac{\\ln 50}{\\ln 7}$", "M1", "$= 2.0104\\ldots$, or go there directly with $\\log_7 50$"],
            ["$x = 0.505$", "A1", "awrt 0.505"]],
          methods: [
            { name: "Take $\\ln$ of both sides", rec: true, when: "Always works, and it is what the scheme looks for.", lines: [["$(2x + 1)\\ln 7 = \\ln 50$", "M1"], ["$2x + 1 = \\frac{\\ln 50}{\\ln 7}$", "M1"], ["$x = 0.505$", "A1"]], slip: "Writing $2x + 1\\ln 7$ without the bracket." },
            { name: "Use $\\log_7$ at once", when: "Fast when the calculator has a log key with a base.", lines: [["$2x + 1 = \\log_7 50$", "M1"], ["$2x + 1 = 2.0104\\ldots$", "M1"], ["$x = 0.505$", "A1"]], slip: "Rounding $\\log_7 50$ to 2.01 before halving." }] },
        { v: "B", t: "The unknown in both powers, exact answer", m: 4,
          q: "Solve the equation $5^{x + 2} = 3^{2x - 1}$, giving your answer in the form $\\dfrac{\\ln a}{\\ln b}$, where $a$ and $b$ are rational numbers.",
          steps: [["$(x + 2)\\ln 5 = (2x - 1)\\ln 3$", "M1", "Logs of both sides"],
            ["$2\\ln 5 + \\ln 3 = 2x\\ln 3 - x\\ln 5$", "M1", "Expand, then $x$ terms on one side"],
            ["$x(2\\ln 3 - \\ln 5) = 2\\ln 5 + \\ln 3$", "A1", "Factorise"],
            ["$x = \\dfrac{\\ln 75}{\\ln\\frac95}$", "A1", "Laws of logs on top and bottom. About 7.35"]] },
        { v: "C", t: "The least whole number, base less than 1", m: 4,
          q: "The probability that a component is still working after $n$ days is $0.92^n$. Find the least number of complete days after which this probability is less than 0.05",
          steps: [["$0.92^n < 0.05 \\Rightarrow n\\ln 0.92 < \\ln 0.05$", "M1", "$\\ln$ is increasing, so the sign stays for now"],
            ["$\\ln 0.92 < 0$, so dividing reverses the inequality: $n > \\dfrac{\\ln 0.05}{\\ln 0.92}$", "M1", "Say why it reverses"],
            ["$n > 35.9$", "A1", ""],
            ["36 days", "A1", "Check: $0.92^{35} = 0.0540$, $0.92^{36} = 0.0497$"]] },
        { v: "D", t: "The same base: no logs needed", m: 3,
          q: "Solve the equation $9^{x + 1} = 27^{2 - x}$, giving your answer as an exact fraction.",
          steps: [["$\\left(3^2\\right)^{x + 1} = \\left(3^3\\right)^{2 - x}$", "M1", "9 and 27 are both powers of 3"],
            ["$2x + 2 = 6 - 3x$", "M1", "Equal bases, so the powers are equal"],
            ["$x = \\frac45$", "A1", ""]],
          methods: [
            { name: "Write both sides as powers of 3", rec: true, when: "Both numbers are powers of the same number: 4, 8 and 16; 9, 27 and 81; 25 and 125.", lines: [["$3^{2x + 2} = 3^{6 - 3x}$", "M1"], ["$2x + 2 = 6 - 3x$", "M1"], ["$x = \\frac45$", "A1"]], slip: "$\\left(3^2\\right)^{x + 1} = 3^{2x + 1}$: the 2 multiplies the whole power." },
            { name: "Logs", when: "You did not spot the common base. It still scores, but the exact fraction needs $\\ln 27 = \\frac32\\ln 9$.", lines: [["$(x + 1)\\ln 9 = (2 - x)\\ln 27$", "M1"], ["$(x + 1) = \\frac32(2 - x)$", "M1"], ["$x = \\frac45$", "A1"]], slip: "Leaving 0.8 from rounded logs and calling it exact." }] },
        { v: "E", t: "Different bases that multiply together", m: 4,
          q: "Solve the equation $2^{x + 3} \\times 5^x = 7$, giving your answer in the form $\\log_{10} k$, where $k$ is an exact fraction.",
          steps: [["$2^{x + 3} = 8 \\times 2^x$", "M1", "Index law"],
            ["$8 \\times 10^x = 7$", "M1", "$2^x \\times 5^x = 10^x$: same power, so the bases multiply"],
            ["$10^x = \\frac78$", "A1", ""],
            ["$x = \\log_{10}\\frac78$", "A1", "Negative, about $-0.058$, because $\\frac78 < 1$"]] }
      ]
    }, {
      id: "m.log-quadratic",
      rules: ["Look for a power and its square: $4^x = \\left(2^x\\right)^2$, $\\mathrm{e}^{2x} = \\left(\\mathrm{e}^x\\right)^2$, $3^{2x + 1} = 3\\left(3^x\\right)^2$.",
        "State the substitution, for example $u = 3^x$, and write the quadratic in $u$.",
        "A term in $\\mathrm{e}^{-x}$: multiply every term by $\\mathrm{e}^x$ first.",
        "$a^x$ is always positive: a zero or negative value of $u$ is rejected, with that reason.",
        "Finish by solving for $x$. A value of $u$ is not an answer."],
      traps: [{ text: "Writing $3^{2x + 1}$ as $9 \\times 3^x$ or $\\left(3^x\\right)^2 + 3$. It is $3 \\times \\left(3^x\\right)^2$." },
        { text: "Taking logs of $4^x - 10 \\times 2^x + 16 = 0$ term by term. Three terms, so it is a quadratic." },
        { text: "Stopping at $u = 2$ and $u = 8$." }],
      variations: [
        { v: "A", t: "$4^x$ and $2^x$", m: 4,
          q: "Solve the equation $4^x - 10 \\times 2^x + 16 = 0$",
          steps: [["Let $u = 2^x$. Then $4^x = u^2$, so $u^2 - 10u + 16 = 0$", "M1", "$4^x = \\left(2^2\\right)^x = \\left(2^x\\right)^2$"],
            ["$(u - 2)(u - 8) = 0 \\Rightarrow u = 2$ or $u = 8$", "A1", ""],
            ["$2^x = 2$ or $2^x = 8$", "M1", "Back to $x$"],
            ["$x = 1$ or $x = 3$", "A1", "Both values of $u$ are positive, so both stay"]] },
        { v: "B", t: "An index law first, and a root to reject", m: 5,
          q: "Using the substitution $u = 3^x$, or otherwise, solve the equation $3^{2x + 1} + 5 \\times 3^x = 2$",
          steps: [["$3^{2x + 1} = 3 \\times 3^{2x} = 3u^2$", "M1", "The $+1$ becomes a factor of 3"],
            ["$3u^2 + 5u - 2 = 0$", "A1", ""],
            ["$(3u - 1)(u + 2) = 0 \\Rightarrow u = \\frac13$ or $u = -2$", "M1", ""],
            ["$3^x = -2$ has no solution, because $3^x > 0$ for all $x$.", "B1", "Reason needed"],
            ["$3^x = \\frac13 \\Rightarrow x = -1$", "A1", ""]] },
        { v: "C", t: "$\\mathrm{e}^x$ and $\\mathrm{e}^{-x}$", m: 4,
          q: "Find the exact solution of the equation $\\mathrm{e}^x - 6\\mathrm{e}^{-x} = 1$",
          steps: [["Multiply by $\\mathrm{e}^x$: $\\mathrm{e}^{2x} - 6 = \\mathrm{e}^x$", "M1", "$\\mathrm{e}^{-x} \\times \\mathrm{e}^x = 1$"],
            ["$\\left(\\mathrm{e}^x\\right)^2 - \\mathrm{e}^x - 6 = 0 \\Rightarrow \\left(\\mathrm{e}^x - 3\\right)\\left(\\mathrm{e}^x + 2\\right) = 0$", "M1", "A quadratic in $\\mathrm{e}^x$"],
            ["$\\mathrm{e}^x = 3$; $\\mathrm{e}^x = -2$ is impossible because $\\mathrm{e}^x > 0$", "A1", ""],
            ["$x = \\ln 3$", "A1", "Exact"]] },
        { v: "D", t: "Where two curves meet", m: 6,
          q: "The curves with equations $y = 25^x$ and $y = 4 \\times 5^x + 12$ meet at the point $P$. Find the exact coordinates of $P$, writing the $x$-coordinate in the form $\\log_5 k$.",
          steps: [["$25^x = 4 \\times 5^x + 12$", "M1", "Equal $y$-coordinates"],
            ["With $u = 5^x$: $u^2 - 4u - 12 = 0$", "A1", ""],
            ["$(u - 6)(u + 2) = 0 \\Rightarrow u = 6$ or $u = -2$", "M1", ""],
            ["$5^x > 0$, so $u = 6$", "B1", "That is why there is only one point"],
            ["$x = \\log_5 6$", "A1", ""],
            ["$y = 6^2 = 36$: $P$ is $\\left(\\log_5 6, 36\\right)$", "A1", "$25^x = u^2$. Coordinates were asked for"]] }
      ]
    }],
    practice: [
      [1, 3, "Solve the equation $3^{2x - 5} = 40$, giving your answer to 3 significant figures.", ["M1: $(2x - 5)\\ln 3 = \\ln 40$ or $2x - 5 = \\log_3 40$", "M1: rearranges to $x = \\ldots$", "A1: awrt 4.18"], { arch: "m.take-logs" }],
      [1, 3, "Solve the equation $6 \\times 1.5^x = 45$, giving your answer to 3 significant figures.", ["B1: $1.5^x = 7.5$", "M1: $x = \\dfrac{\\ln 7.5}{\\ln 1.5}$", "A1: awrt 4.97"], { arch: "m.take-logs" }],
      [2, 4, "Find the exact solution of the equation $2^{x + 4} = 7^{x - 1}$, giving your answer in the form $\\dfrac{\\ln p}{\\ln q}$, where $p$ and $q$ are rational numbers.", ["M1: $(x + 4)\\ln 2 = (x - 1)\\ln 7$", "M1: collects terms in $x$ on one side", "A1: $x(\\ln 7 - \\ln 2) = 4\\ln 2 + \\ln 7$", "A1: $x = \\dfrac{\\ln 112}{\\ln\\frac72}$"], { arch: "m.take-logs" }],
      [2, 4, "Solve the equation $9^x - 12 \\times 3^x + 27 = 0$", ["M1: writes as a quadratic in $3^x$", "A1: $3^x = 3$ or $3^x = 9$", "M1: solves for $x$ from at least one of their positive values", "A1: $x = 1$ and $x = 2$"], { arch: "m.log-quadratic" }],
      [2, 8, "Ama puts £2500 into account A, which pays 3.2% compound interest at the end of each year. On the same day Ben puts £2900 into account B, which pays 2.1% compound interest at the end of each year. No other money is paid in or taken out.", [], { parts: [[1, "Write down an expression for the value, in pounds, of Ama's account at the end of $n$ years.", ["B1: $2500 \\times 1.032^n$"]], [3, "Find the least number of complete years after which Ama's account is worth more than £4000", ["M1: $1.032^n > 1.6$", "M1: $n > \\dfrac{\\ln 1.6}{\\ln 1.032}$ $(= 14.92\\ldots)$", "A1: 15 years"]], [4, "Find the least number of complete years after which Ama's account is worth more than Ben's.", ["M1: $2500 \\times 1.032^n > 2900 \\times 1.021^n$", "M1: $\\left(\\dfrac{1.032}{1.021}\\right)^n > 1.16$", "M1: takes logs correctly to find $n > 13.85\\ldots$", "A1: 14 years"]]], arch: "m.take-logs" }],
      [3, 6, "The equation $2\\mathrm{e}^x + 15\\mathrm{e}^{-x} = 13$ has two solutions. Find the exact value of the difference between them, giving your answer as a single logarithm.", ["M1: multiplies by $\\mathrm{e}^x$: $2\\mathrm{e}^{2x} - 13\\mathrm{e}^x + 15 = 0$", "M1: solves their quadratic in $\\mathrm{e}^x$: $\\left(2\\mathrm{e}^x - 3\\right)\\left(\\mathrm{e}^x - 5\\right) = 0$", "A1: $\\mathrm{e}^x = \\frac32$ or $\\mathrm{e}^x = 5$", "A1: $x = \\ln\\frac32$ and $x = \\ln 5$", "M1: subtracts, using $\\ln a - \\ln b = \\ln\\frac{a}{b}$", "A1: $\\ln\\frac{10}{3}$"], { arch: "m.log-quadratic" }],
      [3, 8, "$\\mathrm{e}^{2x} - 6\\mathrm{e}^x + k = 0$, where $k$ is a constant.", [], { parts: [[3, "Find the exact solutions of the equation when $k = 8$", ["M1: $\\left(\\mathrm{e}^x - 2\\right)\\left(\\mathrm{e}^x - 4\\right) = 0$", "A1: $x = \\ln 2$", "A1: $x = \\ln 4$ oe"]], [5, "Find the range of values of $k$ for which the equation has two distinct real solutions. Give full reasons for your answer.", ["M1: uses the discriminant of $u^2 - 6u + k = 0$: $36 - 4k > 0$", "A1: $k < 9$", "M1: states that both values of $u = \\mathrm{e}^x$ must be positive", "A1: the product of the roots is $k$ and their sum is 6, so both are positive only if $k > 0$", "A1: $0 < k < 9$"]]], arch: "m.log-quadratic" }]
    ]
  };

})();

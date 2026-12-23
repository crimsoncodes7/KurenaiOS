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

})();

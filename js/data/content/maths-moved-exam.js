/* Kurenai OS — curated exam questions upgraded from moved Maths flashcards
   (CM-33): 28 self-contained Edexcel-style items (22 Pure, 3 Mechanics,
   3 Statistics) retaining qk "c<i>" so existing FSRS schedules stay linked. */
(function (X) {
  "use strict";

  /* ==================== PURE MATHS (22) ==================== */

  X("maths:2.4", {
    exam: [
      {
        qk: "c9",
        moved: "maths:2.4:9",
        q: "Solve the simultaneous equations $y = 2x - 1$ and $x^2 + y^2 = 13$.",
        marks: 4,
        ms: [
          "M1: substitutes $y = 2x - 1$ into $x^2 + y^2 = 13$ to obtain $5x^2 - 4x - 12 = 0$",
          "M1: factorises $(5x + 6)(x - 2) = 0$ (or uses the quadratic formula)",
          "A1: $x = 2$ and $x = -\\frac{6}{5}$ ($-1.2$)",
          "A1: corresponding $y$-values $y = 3$ and $y = -\\frac{17}{5}$ ($-3.4$)",
          "**Answer:** $(2, 3)$ and $(-1.2, -3.4)$"
        ]
      },
      {
        qk: "c14",
        moved: "maths:2.4:14",
        q: "Solve the simultaneous equations $2x - y = 4$ and $x^2 + xy = 12$, giving your answers in exact surd form.",
        marks: 4,
        ms: [
          "M1: rearranges to $y = 2x - 4$ and substitutes to obtain $3x^2 - 4x - 12 = 0$",
          "M1: applies the quadratic formula $x = \\frac{4 \\pm \\sqrt{16 + 144}}{6}$",
          "A1: $x = \\frac{2 \\pm 2\\sqrt{10}}{3}$",
          "A1: corresponding $y = \\frac{-8 \\pm 4\\sqrt{10}}{3}$",
          "**Answer:** $\\left(\\frac{2 + 2\\sqrt{10}}{3},\\, \\frac{-8 + 4\\sqrt{10}}{3}\\right)$ and $\\left(\\frac{2 - 2\\sqrt{10}}{3},\\, \\frac{-8 - 4\\sqrt{10}}{3}\\right)$"
        ]
      }
    ]
  });

  X("maths:4.3", {
    exam: [
      {
        qk: "c12",
        moved: "maths:4.3:12",
        q: "Evaluate $\\displaystyle\\sum_{r=5}^{10} 2r$.",
        marks: 3,
        ms: [
          "M1: writes as $\\displaystyle\\sum_{r=1}^{10} 2r - \\sum_{r=1}^{4} 2r$ (or identifies arithmetic series with $a = 10$, $l = 20$, $n = 6$)",
          "M1: evaluates $\\frac{10}{2}(2 + 20) - \\frac{4}{2}(2 + 8)$ or $\\frac{6}{2}(10 + 20)$",
          "A1: $90$",
          "**Answer:** $90$"
        ]
      }
    ]
  });

  X("maths:4.4", {
    exam: [
      {
        qk: "c15",
        moved: "maths:4.4:15",
        q: "The sum of the first $n$ terms of a sequence is given by $S_n = 3n^2 + 2n$ for all $n \\ge 1$. Find a simplified expression for the $n$th term, $u_n$.",
        marks: 3,
        ms: [
          "M1: uses $u_n = S_n - S_{n-1}$ (for $n \\ge 2$)",
          "M1: expands $3n^2 + 2n - [3(n - 1)^2 + 2(n - 1)]$",
          "A1: $u_n = 6n - 1$ (and verifies $u_1 = S_1 = 5$ matches for $n = 1$)",
          "**Answer:** $u_n = 6n - 1$"
        ]
      }
    ]
  });

  X("maths:5.5", {
    exam: [
      {
        qk: "c12",
        moved: "maths:5.5:12",
        q: "Prove that $\\dfrac{\\cos\\theta}{1 + \\sin\\theta} + \\dfrac{\\cos\\theta}{1 - \\sin\\theta} \\equiv 2\\sec\\theta$, where $\\cos\\theta \\ne 0$.",
        marks: 3,
        ms: [
          "M1: combines over the common denominator $(1 + \\sin\\theta)(1 - \\sin\\theta)$ to get $\\frac{\\cos\\theta(1 - \\sin\\theta) + \\cos\\theta(1 + \\sin\\theta)}{1 - \\sin^2\\theta}$",
          "M1: simplifies numerator to $2\\cos\\theta$ and uses $1 - \\sin^2\\theta \\equiv \\cos^2\\theta$",
          "A1: cancels $\\cos\\theta$ to obtain $\\frac{2}{\\cos\\theta} = 2\\sec\\theta$ (cso)",
          "**Answer:** LHS $= \\frac{2\\cos\\theta}{\\cos^2\\theta} = \\frac{2}{\\cos\\theta} = 2\\sec\\theta$"
        ]
      }
    ]
  });

  X("maths:5.7", {
    exam: [
      {
        qk: "c7",
        moved: "maths:5.7:7",
        q: "Solve, for $0 \\le \\theta < 360^\\circ$, the equation $2\\sin^2\\theta - \\sin\\theta - 1 = 0$.",
        marks: 3,
        ms: [
          "M1: factorises $(2\\sin\\theta + 1)(\\sin\\theta - 1) = 0$",
          "A1: $\\sin\\theta = -\\frac{1}{2}$ or $\\sin\\theta = 1$",
          "A1: $\\theta = 90^\\circ, 210^\\circ, 330^\\circ$",
          "**Answer:** $\\theta = 90^\\circ, 210^\\circ, 330^\\circ$"
        ]
      }
    ]
  });

  X("maths:5.8", {
    exam: [
      {
        qk: "c12",
        moved: "maths:5.8:12",
        q: "Prove that $\\tan\\theta + \\cot\\theta \\equiv 2\\operatorname{cosec}2\\theta$, where $\\theta \\ne \\frac{n\\pi}{2}$ ($n \\in \\mathbb{Z}$).",
        marks: 3,
        ms: [
          "M1: writes $\\frac{\\sin\\theta}{\\cos\\theta} + \\frac{\\cos\\theta}{\\sin\\theta} = \\frac{\\sin^2\\theta + \\cos^2\\theta}{\\sin\\theta\\cos\\theta}$",
          "M1: uses $\\sin^2\\theta + \\cos^2\\theta \\equiv 1$ and $\\sin 2\\theta \\equiv 2\\sin\\theta\\cos\\theta$",
          "A1: obtains $\\frac{1}{\\frac{1}{2}\\sin 2\\theta} = 2\\operatorname{cosec}2\\theta$ (cso)",
          "**Answer:** LHS $= \\frac{1}{\\sin\\theta\\cos\\theta} = \\frac{2}{\\sin 2\\theta} = 2\\operatorname{cosec}2\\theta$"
        ]
      }
    ]
  });

  X("maths:6.1", {
    exam: [
      {
        qk: "c101",
        moved: "maths:6.1:101",
        q: "Solve the equation $e^{2x} - 3e^x + 2 = 0$, giving your answers in exact form.",
        marks: 3,
        ms: [
          "M1: recognises a quadratic in $e^x$ and factorises $(e^x - 1)(e^x - 2) = 0$",
          "A1: $e^x = 1$ or $e^x = 2$",
          "A1: $x = 0$ or $x = \\ln 2$",
          "**Answer:** $x = 0$ or $x = \\ln 2$"
        ]
      }
    ]
  });

  X("maths:6.5", {
    exam: [
      {
        qk: "c10",
        moved: "maths:6.5:10",
        q: "Solve the equation $5^{2x} - 6(5^x) + 5 = 0$.",
        marks: 4,
        ms: [
          "M1: rewrites $5^{2x}$ as $(5^x)^2$",
          "M1: factorises $(5^x - 1)(5^x - 5) = 0$",
          "A1: $5^x = 1$ or $5^x = 5$",
          "A1: $x = 0$ and $x = 1$",
          "**Answer:** $x = 0, 1$"
        ]
      },
      {
        qk: "c13",
        moved: "maths:6.5:13",
        q: "Solve the equation $7^x = 3^{x+1}$, giving your answer to 3 significant figures.",
        marks: 3,
        ms: [
          "M1: takes logarithms of both sides: $x\\ln 7 = (x + 1)\\ln 3$",
          "M1: collects $x$ terms: $x(\\ln 7 - \\ln 3) = \\ln 3$",
          "A1: $x = \\frac{\\ln 3}{\\ln 7 - \\ln 3} = 1.30$ (3 s.f.)",
          "**Answer:** $x = 1.30$ (3 s.f.)"
        ]
      }
    ]
  });

  X("maths:7.4", {
    exam: [
      {
        qk: "c19",
        moved: "maths:7.4:19",
        q: "The volume $V\\text{ cm}^3$ of a sphere of radius $r\\text{ cm}$ is given by $V = \\frac{4}{3}\\pi r^3$. Given that the volume is increasing at a constant rate of $10\\text{ cm}^3\\text{ s}^{-1}$, find the exact rate of increase of the radius when $r = 2\\text{ cm}$.",
        marks: 3,
        ms: [
          "M1: differentiates to find $\\frac{dV}{dr} = 4\\pi r^2$",
          "M1: uses the chain rule $\\frac{dr}{dt} = \\frac{dV}{dt} \\div \\frac{dV}{dr}$ at $r = 2$",
          "A1: $\\frac{10}{16\\pi} = \\frac{5}{8\\pi}\\text{ cm s}^{-1}$",
          "**Answer:** $\\frac{5}{8\\pi}\\text{ cm s}^{-1}$"
        ]
      }
    ]
  });

  X("maths:8.1", {
    exam: [
      {
        qk: "c7",
        moved: "maths:8.1:7",
        q: "A curve has gradient $\\dfrac{dy}{dx} = 3x^2 - 4$ and passes through the point $(2, 5)$. Find the equation of the curve in the form $y = f(x)$.",
        marks: 3,
        ms: [
          "M1: integrates to $y = x^3 - 4x + c$",
          "M1: substitutes $x = 2, y = 5$ to find $c$",
          "A1: $y = x^3 - 4x + 5$",
          "**Answer:** $y = x^3 - 4x + 5$"
        ]
      },
      {
        qk: "c101",
        moved: "maths:8.1:101",
        q: "Evaluate $\\displaystyle\\int_1^4 \\left(3\\sqrt{x} - \\frac{2}{x^2}\\right)\\mathrm{d}x$, showing all stages of your working.",
        marks: 3,
        ms: [
          "M1: writes as $3x^{1/2} - 2x^{-2}$ and integrates to $2x^{3/2} + 2x^{-1}$",
          "M1: substitutes limits $4$ and $1$: $(2(8) + \\frac{2}{4}) - (2 + 2)$",
          "A1: $\\frac{25}{2}$ ($12.5$)",
          "**Answer:** $\\frac{25}{2}$"
        ]
      },
      {
        qk: "c102",
        moved: "maths:8.1:102",
        q: "Given that $k > 1$ and $\\displaystyle\\int_1^k (2x + 3)\\,\\mathrm{d}x = 24$, find the value of $k$.",
        marks: 4,
        ms: [
          "M1: integrates to $[x^2 + 3x]_1^k$",
          "M1: applies limits to form $k^2 + 3k - 4 = 24$",
          "M1: solves $k^2 + 3k - 28 = 0 \\Rightarrow (k + 7)(k - 4) = 0$",
          "A1: $k = 4$ (rejecting $k = -7$ since $k > 1$)",
          "**Answer:** $k = 4$"
        ]
      }
    ]
  });

  X("maths:8.2", {
    exam: [
      {
        qk: "c15",
        moved: "maths:8.2:15",
        q: "Find $\\displaystyle\\int \\sin^2 x\\,\\mathrm{d}x$.",
        marks: 3,
        ms: [
          "M1: uses $\\cos 2x \\equiv 1 - 2\\sin^2 x$ to write $\\sin^2 x = \\frac{1}{2}(1 - \\cos 2x)$",
          "M1: integrates $\\frac{1}{2}(1 - \\cos 2x)$ with respect to $x$",
          "A1: $\\frac{1}{2}x - \\frac{1}{4}\\sin 2x + c$",
          "**Answer:** $\\frac{1}{2}x - \\frac{1}{4}\\sin 2x + c$"
        ]
      },
      {
        qk: "c18",
        moved: "maths:8.2:18",
        q: "Find $\\displaystyle\\int \\frac{x}{x^2 + 3}\\,\\mathrm{d}x$.",
        marks: 2,
        ms: [
          "M1: recognises $\\frac{1}{2}\\int \\frac{2x}{x^2 + 3}\\,\\mathrm{d}x$ (or substitutes $u = x^2 + 3$)",
          "A1: $\\frac{1}{2}\\ln(x^2 + 3) + c$",
          "**Answer:** $\\frac{1}{2}\\ln(x^2 + 3) + c$"
        ]
      }
    ]
  });

  X("maths:8.3", {
    exam: [
      {
        qk: "c16",
        moved: "maths:8.3:16",
        q: "The finite region $R$ is bounded by the curve $y = e^{2x}(2 - x)$, the $x$-axis and the $y$-axis. Use integration by parts to find the exact area of $R$, giving your answer in the form $\\dfrac{e^a - b}{c}$ where $a$, $b$ and $c$ are integers.",
        marks: 5,
        ms: [
          "B1: identifies $x$-intercept at $x = 2$ (limits $0$ and $2$)",
          "M1: applies integration by parts with $u = 2 - x$ and $\\frac{dv}{dx} = e^{2x}$",
          "A1: correct antiderivative $\\frac{1}{2}(2 - x)e^{2x} + \\frac{1}{4}e^{2x}$",
          "M1: substitutes limits $2$ and $0$ and subtracts: $\\frac{1}{4}e^4 - \\left(1 + \\frac{1}{4}\\right)$",
          "A1: $\\frac{e^4 - 5}{4}$",
          "**Answer:** $\\frac{e^4 - 5}{4}$"
        ]
      }
    ]
  });

  X("maths:8.5", {
    exam: [
      {
        qk: "c10",
        moved: "maths:8.5:10",
        q: "Use integration by parts to find $\\displaystyle\\int x e^{2x}\\,\\mathrm{d}x$.",
        marks: 3,
        ms: [
          "M1: sets $u = x$, $\\frac{dv}{dx} = e^{2x}$ and applies $\\int u\\frac{dv}{dx}\\,\\mathrm{d}x = uv - \\int v\\frac{du}{dx}\\,\\mathrm{d}x$",
          "A1: $\\frac{1}{2}x e^{2x} - \\int \\frac{1}{2}e^{2x}\\,\\mathrm{d}x$",
          "A1: $\\frac{1}{2}x e^{2x} - \\frac{1}{4}e^{2x} + c$",
          "**Answer:** $\\frac{1}{2}x e^{2x} - \\frac{1}{4}e^{2x} + c$"
        ]
      },
      {
        qk: "c14",
        moved: "maths:8.5:14",
        q: "Find $\\displaystyle\\int 2x(x^2 + 2)^{3/2}\\,\\mathrm{d}x$.",
        marks: 3,
        ms: [
          "M1: uses substitution $u = x^2 + 2$ with $\\mathrm{d}u = 2x\\,\\mathrm{d}x$ (or reverse chain rule)",
          "A1: $\\int u^{3/2}\\,\\mathrm{d}u = \\frac{2}{5}u^{5/2} + c$",
          "A1: $\\frac{2}{5}(x^2 + 2)^{5/2} + c$",
          "**Answer:** $\\frac{2}{5}(x^2 + 2)^{5/2} + c$"
        ]
      }
    ]
  });

  X("maths:8.6", {
    exam: [
      {
        qk: "c101",
        moved: "maths:8.6:101",
        q: "Express $\\dfrac{3x + 1}{(x + 1)^2}$ in partial fractions, and hence find $\\displaystyle\\int \\frac{3x + 1}{(x + 1)^2}\\,\\mathrm{d}x$.",
        marks: 4,
        ms: [
          "M1: writes $\\frac{3x + 1}{(x + 1)^2} \\equiv \\frac{A}{x + 1} + \\frac{B}{(x + 1)^2}$ and clears denominators",
          "A1: $A = 3$, $B = -2$",
          "M1: integrates $\\frac{3}{x + 1} - \\frac{2}{(x + 1)^2}$ to $3\\ln|x + 1| + \\frac{2}{x + 1}$",
          "A1: $3\\ln|x + 1| + \\frac{2}{x + 1} + c$",
          "**Answer:** $\\frac{3}{x + 1} - \\frac{2}{(x + 1)^2}$; integral $= 3\\ln|x + 1| + \\frac{2}{x + 1} + c$"
        ]
      }
    ]
  });

  X("maths:8.7", {
    exam: [
      {
        qk: "c8",
        moved: "maths:8.7:8",
        q: "Solve the differential equation $\\dfrac{dy}{dx} = xy$, given that $y = 2$ when $x = 0$. Give your answer in the form $y = f(x)$.",
        marks: 3,
        ms: [
          "M1: separates variables $\\int \\frac{1}{y}\\,\\mathrm{d}y = \\int x\\,\\mathrm{d}x$",
          "A1: $\\ln|y| = \\frac{1}{2}x^2 + c$",
          "A1: substitutes $x = 0, y = 2$ to get $c = \\ln 2$, hence $y = 2e^{x^2/2}$",
          "**Answer:** $y = 2e^{x^2/2}$"
        ]
      }
    ]
  });

  X("maths:9.5", {
    exam: [
      {
        qk: "c11",
        moved: "maths:9.5:11",
        ctx: "The width $w$ metres of a lake is measured at $10\\text{ m}$ intervals from one end ($x = 0$) to the other ($x = 50$).",
        q: "| $x$ (m) | $0$ | $10$ | $20$ | $30$ | $40$ | $50$ |\n| --- | --- | --- | --- | --- | --- | --- |\n| $w$ (m) | $0$ | $12$ | $18$ | $21$ | $15$ | $0$ |\n\nUse the trapezium rule with all the values in the table to estimate the surface area of the lake.",
        marks: 3,
        ms: [
          "B1: strip width $h = 10$",
          "M1: correct trapezium rule structure $\\frac{10}{2}[0 + 0 + 2(12 + 18 + 21 + 15)]$",
          "A1: $660\\text{ m}^2$",
          "**Answer:** $660\\text{ m}^2$"
        ]
      }
    ]
  });

  /* ==================== MECHANICS (3) ==================== */

  X("maths:M8.5", {
    exam: [
      {
        qk: "c10",
        moved: "maths:M8.5:10",
        q: "A block of mass $5\\text{ kg}$ rests on a smooth horizontal floor. A force of magnitude $20\\text{ N}$ acts on the block at an angle of $30^\\circ$ above the horizontal. Taking $g = 9.8\\text{ m s}^{-2}$, find the acceleration of the block and the magnitude of the normal reaction between the block and the floor.",
        marks: 4,
        ms: [
          "M1: resolves horizontally: $20\\cos 30^\\circ = 5a$",
          "A1: $a = 4\\cos 30^\\circ = 2\\sqrt{3} \\approx 3.46\\text{ m s}^{-2}$",
          "M1: resolves vertically: $R + 20\\sin 30^\\circ = 5g$",
          "A1: $R = 49 - 10 = 39\\text{ N}$",
          "**Answer:** $a = 3.46\\text{ m s}^{-2}$ ($2\\sqrt{3}\\text{ m s}^{-2}$), $R = 39\\text{ N}$"
        ]
      }
    ]
  });

  X("maths:M8.6", {
    exam: [
      {
        qk: "c9",
        moved: "maths:M8.6:9",
        q: "A block of mass $5\\text{ kg}$ rests on a rough horizontal table where the coefficient of friction between the block and the table is $\\mu = 0.4$. A horizontal force of $15\\text{ N}$ is applied to the block. Taking $g = 9.8\\text{ m s}^{-2}$, find the magnitude of the frictional force acting on the block, justifying your answer.",
        marks: 3,
        ms: [
          "B1: normal reaction $R = 5g = 49\\text{ N}$",
          "M1: calculates maximum friction $F_{\\max} = \\mu R = 0.4 \\times 49 = 19.6\\text{ N}$",
          "A1: since $15\\text{ N} < 19.6\\text{ N}$, the block remains at rest so the frictional force is $15\\text{ N}$",
          "**Answer:** $15\\text{ N}$ (remains at rest since $15 < \\mu R = 19.6$)"
        ]
      }
    ]
  });

  X("maths:M9.1", {
    exam: [
      {
        qk: "c16",
        moved: "maths:M9.1:16",
        q: "A uniform rod $AB$ of length $4\\text{ m}$ and mass $10\\text{ kg}$ is smoothly hinged at $A$ and rests at an angle of $30^\\circ$ above the horizontal. A particle of mass $5\\text{ kg}$ is attached to the rod at a distance of $3\\text{ m}$ from $A$. The rod is held in equilibrium by a light inextensible string attached to $B$ and perpendicular to the rod. Taking $g = 9.8\\text{ m s}^{-2}$, find the tension $T$ in the string.",
        fig: {"w": 320, "h": 300, "items": [{"line": [[80, 30], [80, 280]], "c": "text2", "w": 4}, {"line": [[80, 270], [175.3, 215.0]], "c": "accent", "w": 4}, {"line": [[175.3, 215.0], [80, 50]], "c": "accent3", "w": 1.6}, {"circle": [151.4, 228.8, 5], "fill": "accent2", "c": "accent2", "w": 1}, {"text": [129.4, 212.8], "t": "5 kg", "size": 11.5, "c": "accent2", "b": true}, {"text": [68, 276], "t": "A", "size": 12.5, "c": "text", "b": true}, {"text": [187.3, 215.0], "t": "B", "size": 12.5, "c": "text", "b": true}, {"arc": [80, 270, 40, 0, 30], "label": "30°", "c": "accent3"}, {"text": [155.4, 246.8], "t": "C", "size": 12.5, "c": "text", "b": true}], "cap": "The light string is attached at $B$ perpendicular to the rod and fixed to the wall."},
      marks: 4,
        ms: [
          "M1: takes moments about $A$ (clockwise = anticlockwise)",
          "A1: clockwise moments: $10g(2\\cos 30^\\circ) + 5g(3\\cos 30^\\circ)$",
          "A1: anticlockwise moment: $4T$",
          "A1: $T = \\frac{35g\\cos 30^\\circ}{4} = 74.3\\text{ N}$ (3 s.f.)",
          "**Answer:** $T = 74.3\\text{ N}$ (3 s.f.)"
        ]
      }
    ]
  });

  /* ==================== STATISTICS (3) ==================== */

  X("maths:S3.2", {
    exam: [
      {
        qk: "c16",
        moved: "maths:S3.2:16",
        q: "Bag A contains $3$ yellow beads and $5$ blue beads. Bag B contains $4$ yellow beads and $2$ blue beads. One bead is taken at random from each bag. Find the probability that both beads are yellow, given that both beads are the same colour.",
        marks: 4,
        msFig: {"w": 520, "h": 156, "items": [{"line": [[24, 78.0], [175, 44.0]], "c": "text2", "w": 1.5}, {"text": [99.5, 52.0], "t": "3/8", "size": 11.5, "c": "accent2"}, {"text": [181, 44.0], "t": "Y", "pos": "e", "size": 12.5, "c": "text", "b": true, "off": 0}, {"line": [[209, 44.0], [345, 27.0]], "c": "accent", "w": 2.4}, {"text": [277.0, 27.5], "t": "4/6", "size": 11.5, "c": "accent2"}, {"text": [351, 27.0], "t": "Y", "pos": "e", "size": 12.5, "c": "accent", "b": true, "off": 0}, {"text": [405, 27.0], "t": "1/4", "pos": "e", "size": 11.5, "c": "accent", "off": 0}, {"line": [[209, 44.0], [345, 61.0]], "c": "text2", "w": 1.5}, {"text": [277.0, 44.5], "t": "2/6", "size": 11.5, "c": "accent2"}, {"text": [351, 61.0], "t": "B", "pos": "e", "size": 12.5, "c": "text", "b": true, "off": 0}, {"text": [405, 61.0], "t": "1/8", "pos": "e", "size": 11.5, "c": "muted", "off": 0}, {"line": [[24, 78.0], [175, 112.0]], "c": "text2", "w": 1.5}, {"text": [99.5, 86.0], "t": "5/8", "size": 11.5, "c": "accent2"}, {"text": [181, 112.0], "t": "B", "pos": "e", "size": 12.5, "c": "text", "b": true, "off": 0}, {"line": [[209, 112.0], [345, 95.0]], "c": "text2", "w": 1.5}, {"text": [277.0, 95.5], "t": "4/6", "size": 11.5, "c": "accent2"}, {"text": [351, 95.0], "t": "Y", "pos": "e", "size": 12.5, "c": "text", "b": true, "off": 0}, {"text": [405, 95.0], "t": "5/12", "pos": "e", "size": 11.5, "c": "muted", "off": 0}, {"line": [[209, 112.0], [345, 129.0]], "c": "accent", "w": 2.4}, {"text": [277.0, 112.5], "t": "2/6", "size": 11.5, "c": "accent2"}, {"text": [351, 129.0], "t": "B", "pos": "e", "size": 12.5, "c": "accent", "b": true, "off": 0}, {"text": [405, 129.0], "t": "5/24", "pos": "e", "size": 11.5, "c": "accent", "off": 0}], "cap": "Bag A, then bag B; the highlighted paths are the two \"same colour\" outcomes."}, ms: [
          "M1: finds $P(\\text{both yellow}) = \\frac{3}{8} \\times \\frac{4}{6} = \\frac{12}{48} = \\frac{1}{4}$",
          "M1: finds $P(\\text{both blue}) = \\frac{5}{8} \\times \\frac{2}{6} = \\frac{10}{48} = \\frac{5}{24}$",
          "M1: uses conditional probability $\\frac{P(\\text{both yellow})}{P(\\text{both yellow}) + P(\\text{both blue})} = \\frac{6/24}{6/24 + 5/24}$",
          "A1: $\\frac{6}{11}$",
          "**Answer:** $\\frac{6}{11}$"
        ]
      }
    ]
  });

  X("maths:S5.2", {
    exam: [
      {
        qk: "c9",
        moved: "maths:S5.2:9",
        q: "For a hypothesis test of $H_0: p = 0.2$ against $H_1: p > 0.2$ at the $5\\%$ significance level using a sample of size $40$, $X \\sim B(40, 0.2)$. Find the acceptance region for $X$.",
        marks: 3,
        ms: [
          "M1: checks upper tail probabilities from $B(40, 0.2)$",
          "A1: $P(X \\ge 12) = 0.0875 > 0.05$ and $P(X \\ge 13) = 0.0432 < 0.05$, so critical region is $X \\ge 13$",
          "A1: acceptance region is $X \\le 12$",
          "**Answer:** $X \\le 12$"
        ]
      },
      {
        qk: "c17",
        moved: "maths:S5.2:17",
        q: "A random variable $X \\sim B(200, 0.015)$ is used for a two-tailed hypothesis test at the $5\\%$ significance level. Find the critical region for $X$ and state the actual significance level of the test.",
        marks: 4,
        ms: [
          "M1: tests lower tail at $2.5\\%$: $P(X = 0) = 0.985^{200} = 0.0487 > 0.025$, so no lower critical region",
          "M1: tests upper tail at $2.5\\%$: $P(X \\ge 7) = 0.0324 > 0.025$",
          "A1: $P(X \\ge 8) = 0.0113 < 0.025$, so critical region is $X \\ge 8$",
          "A1: actual significance level is $0.0113$ ($1.13\\%$)",
          "**Answer:** Critical region $X \\ge 8$ (no lower tail); actual significance level $0.0113$"
        ]
      }
    ]
  });
})(KOS.content.extend);

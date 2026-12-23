/* Kurenai OS — js/data/exams/edexcel-9ma0-p5.js
   Edexcel A-level Mathematics (9MA0) Papers 1 and 2, the full Companion (roadmap
   5.8; invariant 130): Pure 8 and 9: integration; numerical methods (8.1–8.8, 9.1–9.5).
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

  /* ================= 8.1 The Fundamental Theorem of Calculus ================= */
  L["8.1"] = {
    archetypes: [
      { id: "m.integrate-powers",
        rules: [
          "Write every term as a power of $x$ before you integrate: $\\frac{4}{x^3} = 4x^{-3}$ and $5\\sqrt{x} = 5x^{1/2}$. One term with its power raised by one earns the first M1.",
          "Put $+\\,c$ on every indefinite integral. Without it the last A1 goes.",
          "To find a curve from its gradient: integrate with $+\\,c$, substitute the point, then write the full equation $y = \\ldots$ as the last line.",
          "A stationary point gives two facts: $\\frac{dy}{dx} = 0$ there, and the point lies on the curve. Use both.",
          "Simplest form means one coefficient a term: $\\frac{8}{5}x^{5/2}$, not $\\frac{4}{5/2}x^{5/2}$."],
        traps: [
          { text: "Substituting the point into $\\frac{dy}{dx}$ instead of into $y$. The point fixes $c$ only after integrating." },
          { text: "$\\int x^{-3}\\,dx = \\frac{x^{-2}}{-2}$: the power goes UP from $-3$ to $-2$, not down to $-4$." },
          { text: "Finding $c$ correctly, then never writing the equation of the curve that the question asked for." },
          { text: "Integrating twice with one constant. Each integration brings its own: $c$ first, then $d$." }],
        variations: [
          { v: "A", t: "Integrate a sum of powers", m: 4,
            q: "Find\n\n$$\\int \\left(10x^4 + \\frac{6}{x^3} - 4\\right) dx$$\n\nwriting each term in its simplest form.",
            steps: [["Rewrite: $10x^4 + 6x^{-3} - 4$. Then raise each power by one and divide by the new power.", "M1", "$x^n \\to x^{n+1}$ on at least one term"],
              ["$10x^4 \\to \\dfrac{10x^5}{5} = 2x^5$", "A1", "One term correct and simplified"],
              ["$6x^{-3} \\to \\dfrac{6x^{-2}}{-2} = -3x^{-2}$", "A1", "The negative power gives a minus sign"],
              ["$2x^5 - 3x^{-2} - 4x + c$", "A1", "All terms on one line, with $+\\,c$"]],
            trap: "$-3x^{-2}$ and $-\\frac{3}{x^2}$ are the same and both score. $-\\frac{1}{3x^2}$ is not." },
          { v: "B", t: "Find f(x) from f′(x) and a point", m: 5,
            q: "The curve $C$ has equation $y = f(x)$, $x > 0$, where\n\n$$f'(x) = 3\\sqrt{x} - \\frac{12}{x^2}$$\n\nGiven that the point $P(4, 1)$ lies on $C$, find $f(x)$, giving each term in its simplest form.",
            steps: [["$f'(x) = 3x^{1/2} - 12x^{-2}$, so $f(x) = \\dfrac{3x^{3/2}}{3/2} - \\dfrac{12x^{-1}}{-1} + c$", "M1", "Raises a power by one"],
              ["$2x^{3/2}$", "A1", "$3 \\div \\frac32 = 2$"],
              ["$+\\,12x^{-1} + c$", "A1", "Two minus signs make a plus"],
              ["At $P$: $1 = 2(4)^{3/2} + \\dfrac{12}{4} + c = 16 + 3 + c$", "M1", "Uses $x = 4$, $y = 1$ in their $f(x)$ to find $c$; needs a $+\\,c$ to be there"],
              ["$c = -18$, so $f(x) = 2x^{3/2} + \\dfrac{12}{x} - 18$", "A1", "The whole function, not only $c$"]] },
          { v: "C", t: "A stationary point gives a constant, the point gives c", m: 6,
            q: "The curve $C$ has a stationary point at $P(2, -7)$ and\n\n$$\\frac{dy}{dx} = 6x^2 + kx - 12$$\n\nwhere $k$ is a constant.\n\n(a) Show that $k = -6$. (2)\n\n(b) Find the equation of $C$. (4)",
            steps: [["(a) At a stationary point $\\dfrac{dy}{dx} = 0$, so $6(2)^2 + 2k - 12 = 0$", "M1", "Sets the gradient equal to 0 at $x = 2$"],
              ["$24 + 2k - 12 = 0 \\Rightarrow 2k = -12 \\Rightarrow k = -6$", "A1*", "Given answer: at least one line between the substitution and $k = -6$"],
              ["(b) $y = \\displaystyle\\int (6x^2 - 6x - 12)\\,dx$", "M1", "Integrates with their $k$: a power raised by one"],
              ["$y = 2x^3 - 3x^2 - 12x + c$", "A1", "All three terms and $+\\,c$"],
              ["$-7 = 2(8) - 3(4) - 12(2) + c = -20 + c$", "M1", "Substitutes $(2, -7)$"],
              ["$c = 13$, so $y = 2x^3 - 3x^2 - 12x + 13$", "A1", "The equation, starting with $y =$"]],
            trap: "Using $y = 0$ at $P$. It is the gradient that is zero there; $y$ is $-7$." },
          { v: "D", t: "Integrate twice from f″(x)", m: 6,
            q: "The curve with equation $y = f(x)$ passes through the points $(1, 4)$ and $(2, 5)$.\n\nGiven that $f''(x) = 12x - 10$, find $f(x)$.",
            steps: [["$f'(x) = 6x^2 - 10x + c$", "M1", "Integrates once, with a constant"],
              ["$f(x) = 2x^3 - 5x^2 + cx + d$", "M1", "Integrates again: $c$ becomes $cx$ and a second constant appears"],
              ["Both correct, with two different constants.", "A1", "$cx + d$ is needed, not $2c$"],
              ["$(1, 4)$: $2 - 5 + c + d = 4 \\Rightarrow c + d = 7$\n\n$(2, 5)$: $16 - 20 + 2c + d = 5 \\Rightarrow 2c + d = 9$", "dM1", "Uses both points to form two equations; needs both M marks"],
              ["$c = 2$, $d = 5$", "A1", "Subtract the equations"],
              ["$f(x) = 2x^3 - 5x^2 + 2x + 5$", "A1", "Stated in full"]],
            trap: "Two points and one constant do not fit together. If you have only one constant, you lost one on the first integration." }
        ] },
      { id: "m.ftc-limits", title: "Use the theorem: evaluate, find a limit, or reverse a derivative", match: "fundamental theorem|unknown limit",
        rules: [
          "Show the antiderivative in square brackets with its limits, then $F(b) - F(a)$ with both numbers in. A calculator value alone scores nothing when working is asked for.",
          "Put brackets round the whole of $F(a)$ before subtracting: a negative inside it changes sign.",
          "\"Hence\" after a derivative means: the integral is a multiple of what you differentiated. Find the multiple.",
          "$\\int_a^b f'(x)\\,dx = f(b) - f(a)$, the change in $f$ from $a$ to $b$.",
          "With an unknown limit, form the equation, solve it, and say why any extra root is rejected."],
        traps: [
          { text: "Writing $+\\,c$ in a definite integral. It cancels, so leave it out." },
          { text: "$F(b) - F(a)$ with only the first term of $F(a)$ subtracted." },
          { text: "Keeping both roots of the equation for an unknown limit when the question says $k > 2$." },
          { text: "$\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$: swapping the limits changes the sign." }],
        variations: [
          { v: "A", t: "Evaluate and show every stage", m: 4,
            q: "In this question you must show all stages of your working.\n\nShow that\n\n$$\\int_1^9 \\left(6\\sqrt{x} - \\frac{4}{\\sqrt{x}}\\right) dx = 88$$",
            steps: [["$6x^{1/2} - 4x^{-1/2} \\to 4x^{3/2} - 8x^{1/2}$", "M1", "A power raised by one: $x^{1/2} \\to x^{3/2}$ or $x^{-1/2} \\to x^{1/2}$"],
              ["$\\Big[4x^{3/2} - 8x^{1/2}\\Big]_1^9$", "A1", "Both terms correct"],
              ["$= (4 \\times 27 - 8 \\times 3) - (4 - 8)$", "dM1", "Substitutes 9 and 1 and subtracts the right way round"],
              ["$= 84 - (-4) = 88$", "A1*", "The bracket $(4 - 8)$ is seen, and no errors before it"]],
            trap: "$84 - 4 = 80$ comes from losing the bracket round $4 - 8$." },
          { v: "B", t: "Find an unknown limit", m: 4,
            q: "Given that $k > 2$ and\n\n$$\\int_2^k (4x - 5)\\,dx = 14$$\n\nuse algebra to find the value of $k$.",
            steps: [["$\\Big[2x^2 - 5x\\Big]_2^k = (2k^2 - 5k) - (8 - 10)$", "M1", "Integrates and substitutes both limits"],
              ["$2k^2 - 5k + 2 = 14 \\Rightarrow 2k^2 - 5k - 12 = 0$", "A1", "A correct quadratic equal to 0"],
              ["$(2k + 3)(k - 4) = 0$", "M1", "A correct method to solve their three-term quadratic"],
              ["$k = 4$, because $k > 2$ rules out $k = -\\frac32$", "A1", "One value, with the other rejected"]] },
          { v: "C", t: "Differentiate, then hence integrate", m: 5,
            q: "(a) Given that $y = (x^2 + 9)^{3/2}$, find $\\dfrac{dy}{dx}$. (2)\n\n(b) Hence find the exact value of $\\displaystyle\\int_0^4 x\\sqrt{x^2 + 9}\\;dx$. (3)",
            steps: [["(a) Chain rule: $\\dfrac{dy}{dx} = \\dfrac32(x^2 + 9)^{1/2} \\times 2x$", "M1", "The form $Ax(x^2 + 9)^{1/2}$"],
              ["$= 3x\\sqrt{x^2 + 9}$", "A1", "Simplified"],
              ["(b) The integrand is $\\frac13$ of this, so $\\displaystyle\\int x\\sqrt{x^2 + 9}\\;dx = \\tfrac13(x^2 + 9)^{3/2}$", "M1", "Reverses part (a): a multiple of $(x^2 + 9)^{3/2}$"],
              ["$\\Big[\\tfrac13(x^2 + 9)^{3/2}\\Big]_0^4 = \\tfrac13(25^{3/2} - 9^{3/2})$", "dM1", "Both limits. The value at 0 is not zero"],
              ["$= \\tfrac13(125 - 27) = \\dfrac{98}{3}$", "A1", "Exact"]],
            methods: [
              { name: "Reverse part (a)", rec: true, when: "The question says \"hence\". It is also the shortest.", lines: [["Compare with $3x\\sqrt{x^2 + 9}$: the integral is $\\frac13(x^2 + 9)^{3/2}$", "M1"], ["Substitute 4 and 0", "dM1"], ["$\\frac{98}{3}$", "A1"]], slip: "Multiplying by 3 instead of dividing." },
              { name: "Substitution $u = x^2 + 9$", when: "There is no part (a), or the question says \"or otherwise\".", lines: [["$\\frac12\\displaystyle\\int_9^{25} u^{1/2}\\,du$", "M1"], ["$\\Big[\\frac13u^{3/2}\\Big]_9^{25}$", "dM1"], ["$\\frac{98}{3}$", "A1"]], slip: "Leaving the limits as 0 and 4." }],
            trap: "Taking the lower limit as 0 without evaluating it: $\\frac13 \\times 9^{3/2} = 9$." },
          { v: "D", t: "Combine integrals of an unknown function", m: 4,
            q: "Given that $\\displaystyle\\int_1^5 f(x)\\,dx = 12$, find the value of\n\n(a) $\\displaystyle\\int_5^1 f(x)\\,dx$ (1)\n\n(b) $\\displaystyle\\int_1^5 \\big(2f(x) + 3x\\big)\\,dx$ (3)",
            steps: [["(a) $-12$", "B1", "Swapping the limits changes the sign"],
              ["(b) $2\\displaystyle\\int_1^5 f(x)\\,dx + \\int_1^5 3x\\,dx = 24 + \\int_1^5 3x\\,dx$", "M1", "Splits the integral and uses the 12"],
              ["$\\Big[\\tfrac32x^2\\Big]_1^5 = \\tfrac32(25 - 1) = 36$", "M1", "Integrates $3x$ and uses both limits"],
              ["$24 + 36 = 60$", "A1", ""]] }
        ] }
    ],
    practice: [
      [1, 3, "Find $\\displaystyle\\int \\left(9\\sqrt{x} + \\frac{2}{x^2}\\right) dx$, giving each term in its simplest form.", ["M1: raises a power by one: $x^{1/2} \\to x^{3/2}$ or $x^{-2} \\to x^{-1}$", "A1: $6x^{3/2}$ or $-\\dfrac{2}{x}$ (oe)", "A1: $6x^{3/2} - \\dfrac{2}{x} + c$, all on one line with $+\\,c$"], { arch: "m.integrate-powers" }],
      [1, 3, "Showing all stages of your working, find the value of $\\displaystyle\\int_{-1}^{2} (6x^2 - 4x + 1)\\,dx$.", ["M1: integrates: $2x^3 - 2x^2 + x$ (at least one term correct)", "dM1: substitutes 2 and $-1$ and subtracts: $(16 - 8 + 2) - (-2 - 2 - 1)$", "A1: 15 (working must be seen)"], { arch: "m.ftc-limits" }],
      [2, 2, "The curve $y = f(x)$ passes through the point $(2, 7)$ and $\\displaystyle\\int_2^6 f'(x)\\,dx = -3$. Find the value of $f(6)$.", ["M1: uses $f(6) - f(2) = -3$", "A1: $f(6) = 4$"], { arch: "m.ftc-limits" }],
      [2, 5, "A curve has gradient $\\dfrac{dy}{dx} = (3x - 2)^2$ and passes through the point $(1, 2)$. Find the equation of the curve, giving your answer in the form $y = ax^3 + bx^2 + cx + d$.", ["B1: expands to $9x^2 - 12x + 4$", "M1: integrates their expansion: a power raised by one", "A1: $y = 3x^3 - 6x^2 + 4x + d$", "M1: substitutes $(1, 2)$: $2 = 3 - 6 + 4 + d$", "A1: $y = 3x^3 - 6x^2 + 4x + 1$ (accept the unexpanded route $\\frac19(3x - 2)^3 + \\frac{17}{9}$ only if it is then expanded)"], { arch: "m.integrate-powers" }],
      [2, 6, "The curve $C$ crosses the $y$-axis at $(0, 3)$, has a stationary point at $(1, 8)$, and\n\n$\\dfrac{dy}{dx} = 3x^2 + ax + b$, where $a$ and $b$ are constants.", [], { arch: "m.integrate-powers", parts: [
        [1, "Show that $a + b = -3$.", ["B1*: $\\frac{dy}{dx} = 0$ at $x = 1$, so $3 + a + b = 0$ and $a + b = -3$"]],
        [5, "Find the equation of $C$.", ["M1: integrates: $y = x^3 + \\frac{a}{2}x^2 + bx + c$", "B1: $c = 3$ from the $y$-intercept", "M1: uses $(1, 8)$: $1 + \\frac{a}{2} + b + 3 = 8$, so $\\frac{a}{2} + b = 4$", "dM1: solves with $a + b = -3$ to find $a$ and $b$: $a = -14$, $b = 11$", "A1: $y = x^3 - 7x^2 + 11x + 3$"]]] }],
      [2, 7, "Part of a roller coaster's track is modelled by a curve. At a horizontal distance $x$ metres from the start, the height of the track is $h$ metres, where\n\n$\\dfrac{dh}{dx} = \\dfrac{3x^2}{100} - \\dfrac{3x}{5}, \\quad 0 \\le x \\le 30$\n\nThe height of the track at the start is 45 m.", [], { arch: "m.integrate-powers", parts: [
        [3, "Find $h$ in terms of $x$.", ["M1: integrates: a power raised by one", "A1: $\\dfrac{x^3}{100} - \\dfrac{3x^2}{10}$", "A1: $h = \\dfrac{x^3}{100} - \\dfrac{3x^2}{10} + 45$"]],
        [3, "Use calculus to find the height of the lowest point of this part of the track.", ["M1: sets $\\dfrac{dh}{dx} = 0$: $\\dfrac{3x}{100}(x - 20) = 0$", "A1: $x = 20$", "A1: $h = 80 - 120 + 45 = 5$ m, with units"]],
        [1, "Give one reason why the model may not give the true height of a rider.", ["B1: a sensible reason, e.g. the rider sits above the track, or the real track is built from straight and curved sections and may not follow this curve exactly"]]] }],
      [3, 7, "Given that $a$ is a positive constant and $\\displaystyle\\int_a^{2a} (3x^2 - 4)\\,dx = 48$,", [], { arch: "m.ftc-limits", parts: [
        [3, "show that $7a^3 - 4a - 48 = 0$.", ["M1: integrates to $x^3 - 4x$", "M1: substitutes $2a$ and $a$: $(8a^3 - 8a) - (a^3 - 4a)$", "A1*: sets equal to 48 and reaches $7a^3 - 4a - 48 = 0$ with no errors"]],
        [4, "Hence show that there is only one possible value of $a$, and state it.", ["M1: shows $a = 2$ is a root: $56 - 8 - 48 = 0$", "M1: factorises: $(a - 2)(7a^2 + 14a + 24) = 0$", "M1: finds the discriminant of their quadratic: $14^2 - 4(7)(24) = -476$", "A1: discriminant $< 0$, so the quadratic has no real roots and $a = 2$ is the only value"]]] }],
      [3, 8, "$f'(x) = 6x^2 + px + q$, where $p$ and $q$ are constants.\n\nThe curve $y = f(x)$ crosses the $y$-axis at $(0, 10)$. Both $(x - 1)$ and $(x + 2)$ are factors of $f(x)$.", [], { arch: "m.integrate-powers", parts: [
        [6, "Find $f(x)$.", ["M1: integrates: $f(x) = 2x^3 + \\frac{p}{2}x^2 + qx + c$", "A1: a correct integral with $c = 10$", "M1: uses $f(1) = 0$ or $f(-2) = 0$", "A1: $\\frac{p}{2} + q = -12$ and $2p - 2q = 6$ (oe)", "dM1: solves their equations: $p = -6$, $q = -9$", "A1: $f(x) = 2x^3 - 3x^2 - 9x + 10$"]],
        [2, "Hence solve the equation $f(x) = 0$.", ["M1: finds the third factor: $(x - 1)(x + 2)(2x - 5)$", "A1: $x = 1$, $x = -2$, $x = \\frac52$"]]] }]
    ]
  };

})();

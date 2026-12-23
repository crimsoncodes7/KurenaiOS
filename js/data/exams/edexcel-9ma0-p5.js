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

  /* ================= 8.2 Integrating standard functions ================= */
  L["8.2"] = {
    archetypes: [
      { id: "m.definite-show",
        rules: [
          "\"Show that\" needs the antiderivative in square brackets, both limits substituted, and at least one line of exact arithmetic before the printed answer.",
          "Reverse chain rule: divide by the number multiplying $x$. $\\int e^{kx}dx = \\frac1k e^{kx}$ and $\\int \\frac{1}{ax + b}dx = \\frac1a\\ln|ax + b|$.",
          "\"Independent of $k$\": carry $k$ through until it cancels, then say in words that no $k$ is left.",
          "\"Inversely proportional to $k$\": finish at $\\frac{\\text{constant}}{k}$ and name the constant.",
          "Use log laws and exact trig values. One decimal in a show-that loses the final A1*."],
        traps: [
          { text: "$e^{2\\ln 5} = 5^2 = 25$, not 10. Move the 2 up as a power first." },
          { text: "Forgetting $\\frac12$ in $\\int \\sec^2 2x\\,dx = \\frac12\\tan 2x$. The booklet gives it for $kx$: read the $k$." },
          { text: "Leaving out a lower limit of 0 because \"it is zero\". $\\cos 0 = 1$ and $e^0 = 1$." },
          { text: "Stopping at $3\\ln 9 - 3\\ln 3$ when the question asks for $\\ln a$." }],
        variations: [
          { v: "A", t: "Exponentials with log limits", m: 4,
            q: "Show that\n\n$$\\int_{\\ln 2}^{\\ln 5} \\left(2e^{2x} + e^{-x}\\right) dx = \\frac{213}{10}$$",
            steps: [["$\\Big[e^{2x} - e^{-x}\\Big]_{\\ln 2}^{\\ln 5}$", "M1", "$e^{kx} \\to \\frac1k e^{kx}$ on either term"],
              ["Both terms correct: $2 \\times \\frac12 = 1$ and $\\frac{1}{-1} = -1$.", "A1", ""],
              ["$\\left(5^2 - \\dfrac15\\right) - \\left(2^2 - \\dfrac12\\right)$", "dM1", "Uses $e^{2\\ln 5} = 25$ and $e^{-\\ln 5} = \\frac15$, limits the right way round"],
              ["$= \\dfrac{124}{5} - \\dfrac72 = \\dfrac{248 - 35}{10} = \\dfrac{213}{10}$", "A1*", "Exact fractions, no decimals needed"]] },
          { v: "B", t: "Independent of k, and inversely proportional to k", m: 6,
            q: "Given that $k$ is a positive constant,\n\n(a) show that $\\displaystyle\\int_k^{4k} \\frac{1}{\\sqrt{kx}}\\,dx$ is independent of $k$ (3)\n\n(b) show that $\\displaystyle\\int_k^{4k} \\frac{1}{x^2}\\,dx$ is inversely proportional to $k$. (3)",
            steps: [["(a) $\\dfrac{1}{\\sqrt k}\\displaystyle\\int_k^{4k} x^{-1/2}\\,dx = \\dfrac{1}{\\sqrt k}\\Big[2x^{1/2}\\Big]_k^{4k}$", "M1", "Takes the constant $\\frac{1}{\\sqrt k}$ out and integrates $x^{-1/2}$"],
              ["$= \\dfrac{1}{\\sqrt k}\\left(4\\sqrt k - 2\\sqrt k\\right)$", "M1", "$2\\sqrt{4k} = 4\\sqrt k$"],
              ["$= 2$. There is no $k$ in the answer, so the integral is independent of $k$.", "A1", "The value AND the sentence"],
              ["(b) $\\Big[-x^{-1}\\Big]_k^{4k}$", "M1", "$x^{-2} \\to x^{-1}$"],
              ["$= -\\dfrac{1}{4k} + \\dfrac1k$", "M1", "Both limits, with care over signs"],
              ["$= \\dfrac{3}{4k} = \\dfrac34 \\times \\dfrac1k$, which is a constant multiplied by $\\dfrac1k$, so it is inversely proportional to $k$.", "A1", "Names the constant $\\frac34$ or says \"constant over $k$\""]],
            trap: "Reaching $\\frac{3}{4k}$ and stopping. The words \"inversely proportional\" have to be justified." },
          { v: "C", t: "A log term and an algebraic term: find a and b", m: 4,
            q: "Show that\n\n$$\\int_1^4 \\left(\\frac{6}{2x + 1} + x\\right) dx = \\ln a + b$$\n\nwhere $a$ is an integer and $b$ is a rational number, both to be found.",
            steps: [["$\\displaystyle\\int \\frac{6}{2x + 1}\\,dx = \\frac62\\ln|2x + 1| = 3\\ln|2x + 1|$", "M1", "The form $k\\ln|2x + 1|$"],
              ["$\\Big[3\\ln|2x + 1| + \\tfrac12x^2\\Big]_1^4$", "A1", "Both terms correct"],
              ["$= (3\\ln 9 + 8) - \\left(3\\ln 3 + \\tfrac12\\right)$", "dM1", "Substitutes 4 and 1 and subtracts"],
              ["$= 3\\ln\\dfrac93 + \\dfrac{15}{2} = \\ln 27 + \\dfrac{15}{2}$, so $a = 27$, $b = \\dfrac{15}{2}$", "A1", "Quotient law, then power law: $3\\ln 3 = \\ln 3^3$"]],
            trap: "$3\\ln 9 - 3\\ln 3$ is $3\\ln 3$, not $3\\ln 6$: subtracting logs divides." },
          { v: "D", t: "Trig functions with exact limits", m: 4,
            q: "Show that\n\n$$\\int_0^{\\pi/8} \\left(4\\sec^2 2x + 6\\cos 4x\\right) dx = \\frac72$$",
            steps: [["$\\sec^2 2x \\to \\tfrac12\\tan 2x$ and $\\cos 4x \\to \\tfrac14\\sin 4x$", "M1", "One term of the correct form"],
              ["$\\Big[2\\tan 2x + \\tfrac32\\sin 4x\\Big]_0^{\\pi/8}$", "A1", "Both coefficients correct"],
              ["$= \\left(2\\tan\\dfrac{\\pi}{4} + \\dfrac32\\sin\\dfrac{\\pi}{2}\\right) - 0$", "dM1", "Substitutes $\\frac{\\pi}{8}$; both functions are 0 at $x = 0$"],
              ["$= 2(1) + \\dfrac32(1) = \\dfrac72$", "A1*", "The exact values are seen"]] }
        ] },
      { id: "m.integrate-standard", title: "Rewrite, then integrate standard functions term by term", match: "standard function|1/x and",
        rules: [
          "Get to a sum of standard terms first: expand brackets, or divide every term on top by the single term below.",
          "$\\int \\frac{1}{x}\\,dx = \\ln|x| + c$. It is the one power the \"add one\" rule cannot do.",
          "$\\sin kx \\to -\\frac1k\\cos kx$, $\\cos kx \\to \\frac1k\\sin kx$, $e^{kx} \\to \\frac1k e^{kx}$. Differentiate back to check the sign and the $\\frac1k$.",
          "A constant below stays below: $\\int \\frac{3}{5x}\\,dx = \\frac35\\ln|x| + c$."],
        traps: [
          { text: "Integrating the top and the bottom of a fraction separately. There is no quotient rule for integrals." },
          { text: "$\\int \\sin 3x\\,dx = -3\\cos 3x$: that is differentiating. Integrating divides by 3." },
          { text: "$\\int \\frac{3}{5x}\\,dx = 3\\ln|5x|$: the $\\frac15$ is lost. $\\frac35\\ln|5x| + c$ is correct, since $\\ln 5$ joins the constant." }],
        variations: [
          { v: "A", t: "Expand and divide by a root", m: 4,
            q: "Find\n\n$$\\int \\frac{(2x - 3)^2}{\\sqrt x}\\,dx, \\quad x > 0$$\n\ngiving each term in its simplest form.",
            steps: [["$\\dfrac{4x^2 - 12x + 9}{x^{1/2}} = 4x^{3/2} - 12x^{1/2} + 9x^{-1/2}$", "M1", "Expands to three terms and subtracts $\\frac12$ from the powers"],
              ["All three terms correct.", "A1", "$x^2 \\div x^{1/2} = x^{3/2}$"],
              ["$\\dfrac{4x^{5/2}}{5/2} - \\dfrac{12x^{3/2}}{3/2} + \\dfrac{9x^{1/2}}{1/2}$", "dM1", "Raises each power by one and divides"],
              ["$\\dfrac85x^{5/2} - 8x^{3/2} + 18x^{1/2} + c$", "A1", "Simplest form, with $+\\,c$"]] },
          { v: "B", t: "An exponential, a reciprocal and a sine", m: 4,
            q: "Find\n\n$$\\int \\left(4e^{2x} + \\frac{3}{5x} - 6\\sin 3x\\right) dx$$",
            steps: [["$e^{2x} \\to ke^{2x}$, or $\\dfrac1x \\to \\ln|x|$, or $\\sin 3x \\to k\\cos 3x$", "M1", "One term of the correct form"],
              ["$2e^{2x}$", "A1", "$4 \\div 2$"],
              ["$\\dfrac35\\ln|x|$", "A1", "$\\frac{3}{5x} = \\frac35 \\times \\frac1x$"],
              ["$2e^{2x} + \\dfrac35\\ln|x| + 2\\cos 3x + c$", "A1", "$-6 \\times -\\frac13 = +2$, and $+\\,c$"]] },
          { v: "C", t: "Divide by a single term", m: 4,
            q: "Find\n\n$$\\int \\frac{6x^2 - x + 4}{2x}\\,dx$$",
            steps: [["$\\dfrac{6x^2}{2x} - \\dfrac{x}{2x} + \\dfrac{4}{2x} = 3x - \\dfrac12 + \\dfrac2x$", "M1", "Divides every term on top by $2x$"],
              ["All three terms correct.", "A1", "The middle term is $-\\frac12$, not 0"],
              ["$\\dfrac2x \\to 2\\ln|x|$", "M1", "The reciprocal gives a log"],
              ["$\\dfrac32x^2 - \\dfrac12x + 2\\ln|x| + c$", "A1", ""]] },
          { v: "D", t: "Find a curve from a trig gradient", m: 4,
            q: "A curve passes through the point $\\left(\\dfrac{\\pi}{2}, 1\\right)$ and has gradient\n\n$$\\frac{dy}{dx} = 6\\cos 3x - 4\\sin x$$\n\nFind the equation of the curve.",
            steps: [["$y = 2\\sin 3x + 4\\cos x + c$", "M1", "$\\cos 3x \\to k\\sin 3x$ or $\\sin x \\to k\\cos x$"],
              ["Both terms correct.", "A1", "$-4\\sin x \\to +4\\cos x$"],
              ["$1 = 2\\sin\\dfrac{3\\pi}{2} + 4\\cos\\dfrac{\\pi}{2} + c = -2 + 0 + c$", "M1", "Substitutes the point, in radians"],
              ["$c = 3$, so $y = 2\\sin 3x + 4\\cos x + 3$", "A1", "The full equation"]],
            trap: "$\\sin\\frac{3\\pi}{2} = -1$. A calculator left in degrees gives 0.08 and the wrong $c$." }
        ] },
      { id: "m.trig-integrals", title: "Trig integrals that need an identity first", match: "sin\\^2|cos\\^2|tan\\^2|identity",
        rules: [
          "$\\sin^2$ and $\\cos^2$ cannot be integrated as they stand. Rearrange $\\cos 2A = 1 - 2\\sin^2 A = 2\\cos^2 A - 1$ first; writing the identity earns the M1.",
          "Double the angle that is there: $\\cos^2 3x = \\frac12(1 + \\cos 6x)$.",
          "$\\tan^2 x = \\sec^2 x - 1$, and $\\sec^2 x$ integrates to $\\tan x$.",
          "$\\sin x\\cos x = \\frac12\\sin 2x$ turns a product into one standard function.",
          "Work in radians and leave $\\pi$ and surds in the answer."],
        traps: [
          { text: "$\\int \\cos^2 x\\,dx = \\frac13\\cos^3 x$: raising the power works for $x$, not for a function of $x$." },
          { text: "Losing the $\\frac12$ outside the bracket when the constant term is integrated: it gives $\\frac12x$." },
          { text: "Halving the angle by mistake: $\\sin^2 2\\theta$ needs $\\cos 4\\theta$." }],
        variations: [
          { v: "A", t: "A squared cosine", m: 5,
            q: "Find the exact value of\n\n$$\\int_0^{\\pi/12} \\cos^2 3x\\,dx$$",
            steps: [["$\\cos 6x = 2\\cos^2 3x - 1 \\Rightarrow \\cos^2 3x = \\tfrac12(1 + \\cos 6x)$", "M1", "Uses a double-angle identity with angle $6x$"],
              ["$\\displaystyle\\int \\tfrac12(1 + \\cos 6x)\\,dx = \\tfrac12\\left(x + \\ldots\\sin 6x\\right)$", "M1", "Integrates to the form $ax + b\\sin 6x$"],
              ["$\\Big[\\tfrac12x + \\tfrac{1}{12}\\sin 6x\\Big]_0^{\\pi/12}$", "A1", "$\\frac12 \\times \\frac16 = \\frac{1}{12}$"],
              ["$= \\dfrac{\\pi}{24} + \\dfrac{1}{12}\\sin\\dfrac{\\pi}{2} - 0$", "dM1", "Substitutes both limits"],
              ["$= \\dfrac{\\pi}{24} + \\dfrac{1}{12}$", "A1", "Exact; $\\frac{\\pi + 2}{24}$ oe"]] },
          { v: "B", t: "Use the double angle twice", m: 4,
            q: "Find $\\displaystyle\\int 8\\sin^2 x\\cos^2 x\\,dx$.",
            steps: [["$8\\sin^2 x\\cos^2 x = 2(2\\sin x\\cos x)^2 = 2\\sin^2 2x$", "M1", "Uses $\\sin 2x = 2\\sin x\\cos x$"],
              ["$2\\sin^2 2x = 1 - \\cos 4x$", "dM1", "Uses $\\cos 4x = 1 - 2\\sin^2 2x$"],
              ["$\\displaystyle\\int (1 - \\cos 4x)\\,dx = x - \\ldots$", "A1", "The integrand is correct and the $x$ term is right"],
              ["$x - \\tfrac14\\sin 4x + c$", "A1", ""]] },
          { v: "C", t: "Expand a square, then two identities", m: 6,
            q: "Show that\n\n$$\\int_0^{\\pi/2} (\\sin x + 2\\cos x)^2\\,dx = \\frac{5\\pi}{4} + 2$$",
            steps: [["$\\sin^2 x + 4\\sin x\\cos x + 4\\cos^2 x$", "B1", "The middle term is not lost"],
              ["$= 1 + 3\\cos^2 x + 4\\sin x\\cos x$, and $\\cos^2 x = \\tfrac12(1 + \\cos 2x)$", "M1", "Uses $\\sin^2 x + \\cos^2 x = 1$ and a double angle to remove every square"],
              ["$= \\tfrac52 + \\tfrac32\\cos 2x + 2\\sin 2x$", "A1", "$4\\sin x\\cos x = 2\\sin 2x$"],
              ["$\\Big[\\tfrac52x + \\tfrac34\\sin 2x - \\cos 2x\\Big]_0^{\\pi/2}$", "A1", "Every term integrated"],
              ["$\\left(\\dfrac{5\\pi}{4} + 0 - (-1)\\right) - (0 + 0 - 1)$", "dM1", "$\\cos\\pi = -1$ and $\\cos 0 = 1$"],
              ["$= \\dfrac{5\\pi}{4} + 2$", "A1*", "Both ones seen"]],
            trap: "Leaving out the lower limit: $-\\cos 0 = -1$ is what turns 1 into 2." },
          { v: "D", t: "Prove an identity, then hence integrate", m: 7,
            q: "(a) Show that $\\dfrac{1 - \\cos 2x}{1 + \\cos 2x} \\equiv \\tan^2 x$. (3)\n\n(b) Hence find the exact value of $\\displaystyle\\int_{\\pi/6}^{\\pi/3} \\frac{1 - \\cos 2x}{1 + \\cos 2x}\\,dx$. (4)",
            steps: [["(a) $\\dfrac{1 - (1 - 2\\sin^2 x)}{1 + (2\\cos^2 x - 1)}$", "M1", "Uses a double-angle identity on top or bottom"],
              ["$= \\dfrac{2\\sin^2 x}{2\\cos^2 x}$", "A1", "The form of $\\cos 2x$ that removes the 1 in each place"],
              ["$= \\tan^2 x$", "A1*", "No errors"],
              ["(b) $\\tan^2 x = \\sec^2 x - 1$", "M1", "The identity that makes it integrable"],
              ["$\\Big[\\tan x - x\\Big]_{\\pi/6}^{\\pi/3}$", "A1", ""],
              ["$= \\left(\\sqrt3 - \\dfrac{\\pi}{3}\\right) - \\left(\\dfrac{1}{\\sqrt3} - \\dfrac{\\pi}{6}\\right)$", "dM1", "Exact values at both limits"],
              ["$= \\dfrac{2\\sqrt3}{3} - \\dfrac{\\pi}{6}$", "A1", "$\\sqrt3 - \\frac{\\sqrt3}{3} = \\frac{2\\sqrt3}{3}$"]] }
        ] }
    ],
    practice: [
      [1, 3, "Find $\\displaystyle\\int \\left(e^{4x} - 3\\cos\\frac{x}{2}\\right) dx$.", ["M1: $e^{4x} \\to ke^{4x}$ or $\\cos\\frac x2 \\to k\\sin\\frac x2$", "A1: $\\frac14e^{4x}$ or $-6\\sin\\frac x2$", "A1: $\\frac14e^{4x} - 6\\sin\\frac x2 + c$"], { arch: "m.integrate-standard" }],
      [1, 3, "Show that $\\displaystyle\\int_1^{e^4} \\frac{3}{2x}\\,dx = 6$.", ["M1: integrates to $k\\ln x$", "A1: $\\left[\\frac32\\ln x\\right]_1^{e^4}$", "A1*: $\\frac32(4 - 0) = 6$, with $\\ln e^4 = 4$ and $\\ln 1 = 0$ used"], { arch: "m.definite-show" }],
      [2, 4, "Find $\\displaystyle\\int \\frac{(x^2 + 3)^2}{x^2}\\,dx$, giving each term in its simplest form.", ["M1: expands to $x^4 + 6x^2 + 9$ and divides by $x^2$", "A1: $x^2 + 6 + 9x^{-2}$", "dM1: raises a power by one", "A1: $\\frac13x^3 + 6x - \\frac9x + c$"], { arch: "m.integrate-standard" }],
      [2, 5, "Find the exact value of $\\displaystyle\\int_0^{\\pi} \\sin^2\\frac x4\\,dx$.", ["M1: uses $\\cos\\frac x2 = 1 - 2\\sin^2\\frac x4$", "A1: integrand $\\frac12\\left(1 - \\cos\\frac x2\\right)$", "M1: integrates to $ax + b\\sin\\frac x2$", "A1: $\\left[\\frac12x - \\sin\\frac x2\\right]_0^{\\pi}$", "A1: $\\frac{\\pi}{2} - 1$"], { arch: "m.trig-integrals" }],
      [2, 6, "", [], { arch: "m.trig-integrals", parts: [
        [2, "Prove that $(\\sin\\theta - \\cos\\theta)^2 \\equiv 1 - \\sin 2\\theta$.", ["M1: expands and uses $\\sin^2\\theta + \\cos^2\\theta = 1$ or $2\\sin\\theta\\cos\\theta = \\sin 2\\theta$", "A1*: both used, fully correct"]],
        [4, "Hence find the exact value of $\\displaystyle\\int_0^{\\pi/4} (\\sin\\theta - \\cos\\theta)^2\\,d\\theta$.", ["M1: integrates $1 - \\sin 2\\theta$ to $\\theta + k\\cos 2\\theta$", "A1: $\\theta + \\frac12\\cos 2\\theta$", "dM1: substitutes $\\frac{\\pi}{4}$ and 0 and subtracts", "A1: $\\frac{\\pi}{4} - \\frac12$"]]] }],
      [3, 6, "Given that $a$ is a positive constant,", [], { arch: "m.definite-show", parts: [
        [4, "show that $\\displaystyle\\int_a^{3a} \\left(\\frac1x + x\\right) dx = \\ln 3 + 4a^2$.", ["M1: integrates to $\\ln x + \\frac12x^2$ (one term correct)", "A1: both terms correct", "dM1: $\\left(\\ln 3a + \\frac92a^2\\right) - \\left(\\ln a + \\frac12a^2\\right)$", "A1*: $\\ln\\frac{3a}{a} + 4a^2 = \\ln 3 + 4a^2$, with the log step shown"]],
        [2, "Given that the value of this integral is $\\ln 12$, find the exact value of $a$.", ["M1: $4a^2 = \\ln 12 - \\ln 3 = \\ln 4$", "A1: $a = \\frac12\\sqrt{\\ln 4}$ (oe, positive root only)"]]] }],
      [3, 8, "", [], { arch: "m.trig-integrals", parts: [
        [4, "Use $\\cos 3x = \\cos(2x + x)$ to show that $\\cos 3x \\equiv 4\\cos^3 x - 3\\cos x$.", ["M1: $\\cos 2x\\cos x - \\sin 2x\\sin x$", "M1: uses $\\cos 2x = 2\\cos^2 x - 1$ and $\\sin 2x = 2\\sin x\\cos x$", "M1: replaces $\\sin^2 x$ with $1 - \\cos^2 x$", "A1*: $2\\cos^3 x - \\cos x - 2\\cos x + 2\\cos^3 x = 4\\cos^3 x - 3\\cos x$"]],
        [4, "Hence find the exact value of $\\displaystyle\\int_0^{\\pi/6} \\cos^3 x\\,dx$.", ["M1: $\\cos^3 x = \\frac14(\\cos 3x + 3\\cos x)$", "M1: integrates to $a\\sin 3x + b\\sin x$", "A1: $\\left[\\frac{1}{12}\\sin 3x + \\frac34\\sin x\\right]_0^{\\pi/6}$", "A1: $\\frac{1}{12} + \\frac38 = \\frac{11}{24}$"]]] }],
      [3, 6, "The curve $C$ has gradient $\\dfrac{dy}{dx} = \\dfrac{(2e^x - 1)^2}{e^x}$.\n\nThe only stationary point of $C$ has $y$-coordinate $\\ln 16$. Find the equation of $C$, giving your answer in its simplest form.", ["B1: stationary point where $2e^x = 1$, so $x = -\\ln 2$", "M1: expands and divides: $4e^x - 4 + e^{-x}$", "M1: integrates: $e^x \\to e^x$ and $e^{-x} \\to -e^{-x}$", "A1: $y = 4e^x - 4x - e^{-x} + c$", "dM1: substitutes $(-\\ln 2, \\ln 16)$: $\\ln 16 = 2 + 4\\ln 2 - 2 + c$", "A1: $4\\ln 2 = \\ln 16$, so $c = 0$ and $y = 4e^x - 4x - e^{-x}$"], { arch: "m.integrate-standard" }]
    ]
  };

  /* ================= 8.4 Integration as the limit of a sum ================= */
  L["8.4"] = {
    archetypes: [
      { id: "m.limit-sum",
        rules: [
          "Translate before you calculate: $\\lim\\sum$ becomes $\\int$, $\\delta x$ becomes $dx$, and the values under and over the $\\sum$ become the limits. That line alone is the B1.",
          "Everything that multiplies $\\delta x$ goes inside the integral, constants too.",
          "Then it is an ordinary definite integral: square brackets, limits, exact answer in the form asked.",
          "In context, $\\sum(\\text{rate})\\,\\delta t$ is a total amount. Say what it is, with units."],
        traps: [
          { text: "Writing the integral with no limits, or with no $dx$. The mark is for the complete integral." },
          { text: "Keeping the limit or the $\\sum$ in front of the integral. The integral IS the limit." },
          { text: "Adding up values at whole numbers of $x$, as if $\\sum$ meant a series with steps of 1." },
          { text: "Answering $1.5\\ln 5$ when the question asks for $\\ln k$." }],
        variations: [
          { v: "A", t: "Write as an integral and evaluate", m: 3,
            q: "Evaluate\n\n$$\\lim_{\\delta x \\to 0}\\sum_{x = 1}^{8} \\frac{6}{\\sqrt[3]{x}}\\,\\delta x$$\n\nshowing all stages of your working.",
            steps: [["$= \\displaystyle\\int_1^8 6x^{-1/3}\\,dx$", "B1", "The integral with both limits and $dx$"],
              ["$= \\Big[9x^{2/3}\\Big]_1^8$", "M1", "$x^{-1/3} \\to x^{2/3}$: $6 \\div \\frac23 = 9$"],
              ["$= 9(4) - 9(1) = 27$", "A1", "$8^{2/3} = 4$"]] },
          { v: "B", t: "Show that it equals ln k", m: 3,
            q: "(a) Express $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 1.5}^{7.5} \\frac{3}{2x}\\,\\delta x$ as an integral. (1)\n\n(b) Hence show that $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 1.5}^{7.5} \\frac{3}{2x}\\,\\delta x = \\ln k$, where $k$ is a constant to be found. (2)",
            steps: [["(a) $\\displaystyle\\int_{1.5}^{7.5} \\frac{3}{2x}\\,dx$", "B1", "Keeps the $\\frac32$ inside"],
              ["(b) $\\Big[\\tfrac32\\ln x\\Big]_{1.5}^{7.5} = \\tfrac32(\\ln 7.5 - \\ln 1.5) = \\tfrac32\\ln 5$", "M1", "Integrates to $k\\ln x$ and uses the quotient law"],
              ["$= \\ln 5^{3/2} = \\ln(5\\sqrt5)$, so $k = 5\\sqrt5$", "A1", "Power law; $\\sqrt{125}$ or $5^{3/2}$ oe"]],
            trap: "$\\int \\frac{3}{2x}dx$ is $\\frac32\\ln x$, not $3\\ln 2x$." },
          { v: "C", t: "A trig function under the sum", m: 3,
            q: "Find the exact value of $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 0}^{\\pi/6} 4\\cos 3x\\;\\delta x$.",
            steps: [["$\\displaystyle\\int_0^{\\pi/6} 4\\cos 3x\\,dx$", "B1", ""],
              ["$= \\Big[\\tfrac43\\sin 3x\\Big]_0^{\\pi/6}$", "M1", "$\\cos 3x \\to k\\sin 3x$"],
              ["$= \\tfrac43\\sin\\dfrac{\\pi}{2} - 0 = \\dfrac43$", "A1", ""]] },
          { v: "D", t: "A rate in context", m: 5,
            q: "Water leaks from a pipe. After $t$ minutes the rate of leaking is $12e^{-0.2t}$ litres per minute.\n\n(a) Find the exact value of $\\displaystyle\\lim_{\\delta t \\to 0}\\sum_{t = 0}^{10} 12e^{-0.2t}\\,\\delta t$. (4)\n\n(b) State what your answer to part (a) represents. (1)",
            steps: [["(a) $\\displaystyle\\int_0^{10} 12e^{-0.2t}\\,dt$", "B1", "The variable is $t$, so $\\delta t$ becomes $dt$"],
              ["$= \\Big[-60e^{-0.2t}\\Big]_0^{10}$", "M1", "$12 \\div (-0.2) = -60$: form $ke^{-0.2t}$"],
              ["$= -60e^{-2} - (-60)$", "dM1", "Both limits; $e^0 = 1$"],
              ["$= 60(1 - e^{-2})$", "A1", "Exact; about 51.9"],
              ["(b) The total volume of water, in litres, that leaks out in the first 10 minutes.", "B1", "Quantity, units and time interval"]],
            trap: "\"The rate of leaking after 10 minutes\" is the integrand at $t = 10$, not the integral." }
        ] },
      { id: "m.strip-sum", title: "Rectangles under a curve: upper sums, lower sums and their limit", match: "rectangle|strips",
        rules: [
          "Each strip has area (height) × (width). Say which end of the strip gives the height.",
          "Decreasing curve: left-end heights give the upper sum, right-end heights the lower sum. Increasing curve: the other way round.",
          "The true area lies between the two sums. As the strips get thinner both sums tend to $\\int_a^b f(x)\\,dx$.",
          "In an explanation, name the shape of the curve: \"$f$ is decreasing, so each left-hand height is the greatest value on its strip\"."],
        traps: [
          { text: "Using all five heights for four strips. Rectangles use one height each: $n$ strips, $n$ heights." },
          { text: "Halving the end heights as in the trapezium rule. These are rectangles." },
          { text: "Saying \"it is an overestimate because the rectangles are too big\", with no reason from the curve." }],
        variations: [
          { v: "A", t: "Trap an area between two sums", m: 7,
            q: "The figure shows the curve $y = \\dfrac{12}{x^2}$ for $1 \\le x \\le 3$ with four rectangles of width 0.5. The height of each rectangle is the value of $y$ at the left-hand end of its strip.\n\n(a) Find the total area of the four rectangles, to 2 decimal places. (2)\n\n(b) By using the value of $y$ at the right-hand end of each strip, find a lower bound for the area under the curve, to 2 decimal places. (2)\n\n(c) Write $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 1}^{3} \\frac{12}{x^2}\\,\\delta x$ as an integral and show that its value lies between your answers. (3)",
            fig: { x: [0, 3.5], y: [0, 13.5], axes: { xt: [1, 1.5, 2, 2.5, 3], yt: [4, 8, 12] }, items: [
              { poly: [[1, 0], [1, 12], [1.5, 12], [1.5, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
              { poly: [[1.5, 0], [1.5, 5.3333], [2, 5.3333], [2, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
              { poly: [[2, 0], [2, 3], [2.5, 3], [2.5, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
              { poly: [[2.5, 0], [2.5, 1.92], [3, 1.92], [3, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
              { fn: "12/x^2", from: 0.95, to: 3.4, c: "accent2", label: "y = 12/x²", at: 1.5, pos: "ne", dx: 8 }], cap: "Four rectangles of width 0.5, each as tall as the curve at the left of its strip." },
            steps: [["(a) $0.5\\left(12 + \\dfrac{16}{3} + 3 + \\dfrac{48}{25}\\right)$", "M1", "Heights at $x = 1, 1.5, 2, 2.5$, each times 0.5"],
              ["$= 11.13$", "A1", "11.1266…"],
              ["(b) $0.5\\left(\\dfrac{16}{3} + 3 + \\dfrac{48}{25} + \\dfrac43\\right)$", "M1", "Heights at $x = 1.5, 2, 2.5, 3$: the 12 goes and $\\frac43$ comes in"],
              ["$= 5.79$", "A1", "5.7933…"],
              ["(c) $\\displaystyle\\int_1^3 \\frac{12}{x^2}\\,dx$", "B1", "Both limits and $dx$"],
              ["$= \\Big[-\\dfrac{12}{x}\\Big]_1^3 = -4 - (-12) = 8$", "M1", "$x^{-2} \\to x^{-1}$ and both limits"],
              ["$5.79 < 8 < 11.13$, as expected: $\\dfrac{12}{x^2}$ is decreasing, so the left-hand heights are too big and the right-hand heights too small.", "A1", "8 and the comparison"]] },
          { v: "B", t: "n strips, then let n tend to infinity", m: 5,
            q: "The region under $y = x^2$ from $x = 0$ to $x = 3$ is divided into $n$ strips of equal width. Each strip is given a rectangle whose height is the value of $y$ at the right-hand end of the strip.\n\n(a) Show that the total area of the rectangles is $\\displaystyle\\frac{27}{n^3}\\sum_{r = 1}^{n} r^2$. (2)\n\n(b) Given that $\\displaystyle\\sum_{r = 1}^{n} r^2 = \\frac16n(n + 1)(2n + 1)$, use part (a) to find the area under the curve as $n \\to \\infty$. (3)",
            steps: [["(a) Each width is $\\dfrac3n$, and the $r$th strip ends at $x = \\dfrac{3r}{n}$.", "M1", "The width and the right-hand end"],
              ["Total $= \\displaystyle\\sum_{r = 1}^{n} \\left(\\frac{3r}{n}\\right)^2 \\times \\frac3n = \\frac{27}{n^3}\\sum_{r = 1}^{n} r^2$", "A1*", "$\\frac{9r^2}{n^2} \\times \\frac3n$ is seen"],
              ["(b) $\\dfrac{27}{n^3} \\times \\dfrac{n(n + 1)(2n + 1)}{6} = \\dfrac{9(n + 1)(2n + 1)}{2n^2}$", "M1", "Substitutes the given formula"],
              ["$= \\dfrac92\\left(1 + \\dfrac1n\\right)\\left(2 + \\dfrac1n\\right)$", "M1", "Divides through so that each $\\frac1n \\to 0$ can be seen"],
              ["$\\to \\dfrac92 \\times 1 \\times 2 = 9$ as $n \\to \\infty$", "A1", "Agrees with $\\int_0^3 x^2\\,dx = 9$"]] },
          { v: "C", t: "How many strips for a given accuracy", m: 4,
            q: "The area under $y = \\sqrt x$ from $x = 4$ to $x = 9$ is estimated by an upper sum $U$ and a lower sum $L$, each made from $n$ rectangles of equal width $h$.\n\n(a) Explain why $U - L = h$. (2)\n\n(b) Find the least number of strips for which $U - L$ is no more than 0.01. (2)",
            steps: [["(a) $\\sqrt x$ is increasing, so $U$ uses the right-hand heights and $L$ the left-hand heights. Every height except the first and the last is in both sums.", "M1", "Sees that the shared rectangles cancel"],
              ["$U - L = h\\left(\\sqrt9 - \\sqrt4\\right) = h(3 - 2) = h$", "A1", "The last height minus the first, times $h$"],
              ["(b) $h = \\dfrac{9 - 4}{n} = \\dfrac5n \\le 0.01$", "M1", "Width = interval ÷ number of strips"],
              ["$n \\ge 500$, so 500 strips", "A1", ""]] }
        ] }
    ],
    practice: [
      [1, 2, "Write $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 2}^{5} 2x\\,\\delta x$ as an integral, and find its value.", ["B1: $\\displaystyle\\int_2^5 2x\\,dx$", "B1: $25 - 4 = 21$"], { arch: "m.limit-sum" }],
      [1, 3, "Evaluate $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 1}^{4} 3\\sqrt x\\;\\delta x$, showing all stages of your working.", ["B1: $\\displaystyle\\int_1^4 3x^{1/2}\\,dx$", "M1: $\\left[2x^{3/2}\\right]_1^4$ (power raised by one)", "A1: $16 - 2 = 14$"], { arch: "m.limit-sum" }],
      [2, 4, "", [], { arch: "m.limit-sum", parts: [
        [1, "Express $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 0}^{\\ln 3} 6e^{3x}\\,\\delta x$ as an integral.", ["B1: $\\displaystyle\\int_0^{\\ln 3} 6e^{3x}\\,dx$"]],
        [3, "Hence show that its value is 52.", ["M1: $\\left[2e^{3x}\\right]_0^{\\ln 3}$ (form $ke^{3x}$)", "dM1: uses $e^{3\\ln 3} = 27$ and $e^0 = 1$", "A1*: $54 - 2 = 52$"]]] }],
      [2, 4, "Given that $k > 1$ and $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 1}^{k} \\frac6x\\,\\delta x = \\ln 64$, find the value of $k$.", ["B1: writes $\\displaystyle\\int_1^k \\frac6x\\,dx$", "M1: $6\\ln k - 6\\ln 1$", "M1: $\\ln k^6 = \\ln 64$ (or $\\ln 64 = 6\\ln 2$)", "A1: $k = 2$"], { arch: "m.limit-sum" }],
      [2, 8, "The figure shows the curve $y = \\dfrac{10}{x + 1}$ for $0 \\le x \\le 4$, with four rectangles of width 1.", [], { arch: "m.strip-sum",
        fig: { x: [0, 5], y: [0, 11.5], axes: { xt: [1, 2, 3, 4], yt: [2, 4, 6, 8, 10] }, items: [
          { poly: [[0, 0], [0, 5], [1, 5], [1, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
          { poly: [[1, 0], [1, 3.3333], [2, 3.3333], [2, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
          { poly: [[2, 0], [2, 2.5], [3, 2.5], [3, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
          { poly: [[3, 0], [3, 2], [4, 2], [4, 0]], fill: "accent", alpha: 0.12, c: "accent", w: 1.3 },
          { fn: "10/(x+1)", from: 0, to: 4.9, c: "accent2", label: "y = 10/(x + 1)", at: 1, pos: "ne", dx: 6 }], cap: "Four rectangles of width 1 drawn below the curve." },
        parts: [
          [2, "Find the total area of the four rectangles, giving your answer as a fraction.", ["M1: $1 \\times \\left(5 + \\frac{10}{3} + \\frac52 + 2\\right)$, heights at the right of each strip", "A1: $\\frac{77}{6}$"]],
          [4, "Express $\\displaystyle\\lim_{\\delta x \\to 0}\\sum_{x = 0}^{4} \\frac{10}{x + 1}\\,\\delta x$ as an integral and find its exact value.", ["B1: $\\displaystyle\\int_0^4 \\frac{10}{x + 1}\\,dx$", "M1: integrates to $k\\ln(x + 1)$", "dM1: substitutes both limits", "A1: $10\\ln 5$"]],
          [2, "Explain, with reference to the curve, why the answer to part (a) is smaller than the answer to part (b).", ["M1: the curve is decreasing (the gradient is negative)", "A1: so the height at the right of each strip is the least value on that strip, and every rectangle lies below the curve"]]] }],
      [3, 7, "A cyclist moves along a straight road. At time $t$ seconds, $0 \\le t \\le 5$, her velocity is $v = 12t - 3t^2$ m s$^{-1}$.", [], { arch: "m.limit-sum", parts: [
        [3, "Find the value of $\\displaystyle\\lim_{\\delta t \\to 0}\\sum_{t = 0}^{5} v\\,\\delta t$.", ["B1: $\\displaystyle\\int_0^5 (12t - 3t^2)\\,dt$", "M1: $\\left[6t^2 - t^3\\right]_0^5$", "A1: $150 - 125 = 25$"]],
        [4, "Explain why this is not the total distance she travels, and find that distance.", ["B1: $v < 0$ for $4 < t \\le 5$, so she turns round; the sum gives the displacement", "M1: splits the integral at $t = 4$", "A1: $\\displaystyle\\int_0^4 v\\,dt = 32$ and $\\displaystyle\\int_4^5 v\\,dt = -7$", "A1: distance $= 32 + 7 = 39$ m"]]] }],
      [3, 7, "The region under the curve $y = 3x^2$ from $x = 0$ to $x = 2$ is covered by $n$ rectangles of equal width. The height of each rectangle is the value of $y$ at the right-hand end of its strip.\n\nYou may use $\\displaystyle\\sum_{r = 1}^{n} r^2 = \\frac16n(n + 1)(2n + 1)$.", [], { arch: "m.strip-sum", parts: [
        [3, "Show that the total area of the rectangles is $\\dfrac{4(n + 1)(2n + 1)}{n^2}$.", ["B1: width $\\frac2n$ and heights $3\\left(\\frac{2r}{n}\\right)^2$", "M1: $\\displaystyle\\sum_{r = 1}^{n} \\frac{24r^2}{n^3}$ with the given formula substituted", "A1*: $\\frac{24}{n^3} \\times \\frac{n(n + 1)(2n + 1)}{6}$ simplified with no errors"]],
        [1, "Use this expression to state the exact area under the curve.", ["B1: 8, the limit as $n \\to \\infty$"]],
        [3, "Find the least value of $n$ for which the total area of the rectangles is within 1% of the exact area.", ["M1: $\\frac{4(n + 1)(2n + 1)}{n^2} \\le 8.08$", "A1: $0.08n^2 - 12n - 4 \\ge 0$ (oe)", "A1: $n \\ge 150.3\\ldots$, so $n = 151$"]]] }]
    ]
  };

})();

/* Kurenai OS — js/data/exams/edexcel-9ma0-p1.js
   Edexcel A-level Mathematics (9MA0) Papers 1 and 2, the full Companion (roadmap
   5.8; invariant 130): Pure 1 and 2: proof; algebra and functions (1.1, 2.1–2.11).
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

  /* ================= 1.1 Methods of proof ================= */
  L["1.1"] = {
    archetypes: [{
      id: "m.proof-deduction",
      rules: ["Start with the general case in algebra: $2k$ and $2k + 1$ for even and odd, $n - 1$, $n$, $n + 1$ for consecutive integers. Numbers only ever illustrate.",
        "Aim the algebra at the claim. \"A multiple of 8\" needs a factor 8 outside a bracket; \"positive\" needs a square plus a positive number.",
        "Give the reason for each fact that is not algebra: \"$k(k + 1)$ is a product of consecutive integers, so it is even\".",
        "In an inequality proof, start from something true, usually $(a - b)^2 \\ge 0$, and finish at the claim. Say why you may divide.",
        "The last mark is a sentence that repeats the claim, \"for all $n$\" included."],
      traps: [{ text: "Checking $n = 1, 2, 3$ and writing \"so it is always true\". Examples score nothing in a proof by deduction." },
        { text: "Starting an inequality proof by assuming the result and ending at $(a - b)^2 \\ge 0$ with no words. The argument has to run from the true statement to the claim." },
        { text: "Stopping at $8n$. The conclusion, \"which is a multiple of 8 for every integer $n$\", carries a mark." }],
      variations: [
        { v: "A", t: "Consecutive odd numbers: a multiple of 8", m: 4,
          q: "Prove, using algebra, that the difference between the squares of any two consecutive odd numbers is a multiple of 8.",
          steps: [["Let the odd numbers be $2n - 1$ and $2n + 1$, where $n$ is an integer.", "M1", "Consecutive odd numbers differ by 2, so one letter does for both"],
            ["$(2n + 1)^2 - (2n - 1)^2 = (4n^2 + 4n + 1) - (4n^2 - 4n + 1)$", "M1", "Square and subtract, with the second expansion in a bracket"],
            ["$= 8n$", "A1", "The squares and the 1s cancel"],
            ["$n$ is an integer, so $8n$ is a multiple of 8. The difference between the squares of any two consecutive odd numbers is a multiple of 8.", "A1", "The conclusion in words, for any two such numbers"]],
          methods: [{ name: "Difference of two squares", rec: true, when: "Always quicker here: no expanding, so no sign to lose.", lines: [["$(2n + 1)^2 - (2n - 1)^2 = [(2n + 1) - (2n - 1)][(2n + 1) + (2n - 1)]$", "M1 M1"], ["$= 2 \\times 4n = 8n$, a multiple of 8 for every integer $n$", "A1 A1"]] },
            { name: "Expand both squares", when: "When you do not spot the factorisation. Bracket the expression you subtract.", lines: [["$(4n^2 + 4n + 1) - (4n^2 - 4n + 1) = 8n$", "M1 M1 A1"], ["A multiple of 8, with the sentence", "A1"]], slip: "Writing $- 4n^2 - 4n + 1$ for the second square gives 2, and the proof falls apart." }],
          trap: "Calling them $2n + 1$ and $2m + 1$ proves nothing about consecutive numbers." },
        { v: "B", t: "Complete the square, then use it", m: 5,
          q: "(a) Prove that $2x^2 - 12x + 21$ is positive for all real values of $x$. **(3)**\n\n(b) Hence prove that the curve with equation $y = \\frac23 x^3 - 6x^2 + 21x$ has no stationary points. **(2)**",
          steps: [["$2x^2 - 12x + 21 = 2(x - 3)^2 + \\ldots$", "M1", "Take the 2 out of the $x$ terms first"],
            ["$= 2(x - 3)^2 + 3$", "A1", "$2 \\times 9 = 18$ is taken away from 21"],
            ["$(x - 3)^2 \\ge 0$ for all real $x$, so $2(x - 3)^2 + 3 \\ge 3 > 0$.", "A1", "The reason, a square is never negative, is what the mark is for"],
            ["$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = 2x^2 - 12x + 21$", "M1", "It is the expression in part (a): that is the \"hence\""],
            ["By part (a) this is always positive, so $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}$ is never 0 and the curve has no stationary points.", "A1", "Link the sign to the claim"]],
          methods: [{ name: "Complete the square", rec: true, when: "When the question says \"for all real $x$\": the reason is on the page.", lines: [["$2(x - 3)^2 + 3$", "M1 A1"], ["$\\ge 3 > 0$ because a square is at least 0", "A1"]] },
            { name: "Discriminant", when: "Quick, but it needs two facts: no real roots, and the parabola opens upwards.", lines: [["$b^2 - 4ac = 144 - 168 = -24$", "M1 A1"], ["$< 0$, so no real roots, and the coefficient of $x^2$ is positive, so the whole curve is above the $x$-axis", "A1"]], slip: "\"The discriminant is negative, so it is positive\" leaves out the shape and loses the last mark." }] },
        { v: "C", t: "An inequality for positive numbers", m: 4,
          q: "Given that $a$ and $b$ are positive real numbers, prove that\n\n$$(a + b)\\left(\\frac1a + \\frac1b\\right) \\ge 4$$",
          steps: [["$(a - b)^2 \\ge 0$ for all real $a$ and $b$, so $a^2 + b^2 \\ge 2ab$", "M1", "Begin with a true statement about a square"],
            ["Divide by $ab$, which is positive: $\\dfrac{a}{b} + \\dfrac{b}{a} \\ge 2$", "M1", "Say that $ab > 0$: that is what keeps the inequality the same way round"],
            ["$(a + b)\\left(\\dfrac1a + \\dfrac1b\\right) = 1 + \\dfrac{a}{b} + \\dfrac{b}{a} + 1$", "A1", "Expand the left side of the claim"],
            ["$\\ge 2 + 2 = 4$, as required.", "A1*", "Join the two results and finish at the printed line"]],
          methods: [{ name: "Forwards from a square", rec: true, when: "The safest layout: every line follows from the one before.", lines: [["$(a - b)^2 \\ge 0 \\Rightarrow a^2 + b^2 \\ge 2ab$", "M1"], ["$\\div\\, ab > 0$, then expand the product", "M1 A1"], ["$\\ge 4$", "A1*"]] },
            { name: "Left side minus right side", when: "When you cannot see which square to start from: subtract, put over one denominator, and the square appears.", lines: [["$(a + b)\\left(\\frac1a + \\frac1b\\right) - 4 = \\dfrac{a}{b} + \\dfrac{b}{a} - 2$", "M1"], ["$= \\dfrac{a^2 + b^2 - 2ab}{ab} = \\dfrac{(a - b)^2}{ab}$", "M1 A1"], ["$\\ge 0$, since $(a - b)^2 \\ge 0$ and $ab > 0$", "A1*"]] }],
          trap: "Find the starting square by working backwards on rough paper, then write the proof forwards." },
        { v: "D", t: "Never a multiple of 8: two cases and a hidden fact", m: 5,
          q: "Prove that, for all $n \\in \\mathbb{N}$, $n^2 + 3$ is not a multiple of 8.",
          steps: [["Every $n$ is even or odd. If $n = 2k$, then $n^2 + 3 = 4k^2 + 3$", "M1", "Two cases that cover every natural number"],
            ["$= 2(2k^2 + 1) + 1$, which is odd, so it is not a multiple of 8.", "A1", "An odd number has no factor 2, let alone 8"],
            ["If $n = 2k + 1$, then $n^2 + 3 = 4k^2 + 4k + 4 = 4(k^2 + k + 1)$", "M1", "This one is a multiple of 4, so more is needed"],
            ["$k^2 + k = k(k + 1)$ is a product of consecutive integers, so it is even and $k^2 + k + 1$ is odd.", "A1", "4 times an odd number has no factor 8"],
            ["So $4(k^2 + k + 1)$ is not a multiple of 8. In both cases, and so for all $n \\in \\mathbb{N}$, $n^2 + 3$ is not a multiple of 8.", "A1", "Finish the case, then the whole claim"]],
          trap: "\"$4(k^2 + k + 1)$ has a 4, not an 8\" is not a reason: $4 \\times 2$ has an 8 in it. You must show that the bracket is odd." },
        { v: "E", t: "Prove a series result", m: 3,
          q: "Prove that the sum of the first $n$ odd natural numbers is $n^2$.",
          steps: [["The odd numbers $1, 3, 5, \\ldots$ form an arithmetic series with first term 1 and common difference 2.", "B1", "Name the series and its two constants"],
            ["$S_n = \\dfrac{n}{2}\\left[2 \\times 1 + (n - 1) \\times 2\\right]$", "M1", "The sum formula is in the booklet"],
            ["$= \\dfrac{n}{2} \\times 2n = n^2$, as required.", "A1*", "The bracket is $2 + 2n - 2$: show it, because the answer is given"]] }
      ]
    }, {
      id: "m.proof-exhaustion", title: "Prove by exhaustion: every case, or complete a proof by cases", match: "exhaustion|3k|5n|identify error",
      rules: ["Exhaustion works only when the cases are finite: a short list of values, or the possible remainders.",
        "For remainders on division by 3, the cases are $3k$, $3k + 1$, $3k + 2$ (or $3k$, $3k \\pm 1$). By 5 there are five.",
        "Show the working of every case. One missing case loses the accuracy marks.",
        "End with the sentence that makes it exhaustive: \"these are all the possible values\".",
        "Asked for an error in a proof: quote the wrong line, say what it should be, then go on from the corrected line."],
      traps: [{ text: "Two cases for a claim about multiples of 3. Even and odd are the wrong cases: use the remainders on division by the number in the claim." },
        { text: "Every case checked, but nothing that says the list is complete. That sentence is the last mark." },
        { text: "Squaring $3k + 2$ as $9k^2 + 6k + 4$. The middle term is $2 \\times 3k \\times 2 = 12k$." }],
      variations: [
        { v: "A", t: "A short list of values", m: 2,
          q: "Use proof by exhaustion to show that, for $n \\in \\mathbb{N}$, $n \\le 5$,\n\n$$2^{n + 2} > n^2 + 3$$",
          steps: [["$n = 1$: $8 > 4$; $n = 2$: $16 > 7$; $n = 3$: $32 > 12$; $n = 4$: $64 > 19$; $n = 5$: $128 > 28$", "M1", "Both sides worked out for every value"],
            ["These are all the natural numbers up to 5 and the inequality holds for each, so the statement is true.", "A1", "All five correct, and the closing sentence"]] },
        { v: "B", t: "Cubes and multiples of 9: three cases", m: 5,
          q: "Prove that the cube of any natural number is a multiple of 9, or one more than a multiple of 9, or one less than a multiple of 9.",
          steps: [["Every natural number is of the form $3k$, $3k + 1$ or $3k - 1$, where $k$ is an integer.", "M1", "A multiple of 9 comes from cubing something with a 3 in it"],
            ["$(3k)^3 = 27k^3 = 9(3k^3)$, a multiple of 9.", "A1", "Case 1"],
            ["$(3k + 1)^3 = 27k^3 + 27k^2 + 9k + 1$", "M1", "Binomial expansion: $1, 3, 3, 1$"],
            ["$= 9(3k^3 + 3k^2 + k) + 1$, one more than a multiple of 9.", "A1", "Case 2"],
            ["$(3k - 1)^3 = 9(3k^3 - 3k^2 + k) - 1$, one less than a multiple of 9. The three cases cover every natural number, so the statement is proved.", "A1", "Case 3, and the closing sentence"]],
          trap: "Writing $3k + 2$ for the third case is correct but heavier: $(3k + 2)^3$ ends in $+8$, which you must rewrite as $9 - 1$." },
        { v: "C", t: "Find the error, then complete the proof", m: 5,
          q: "A student is trying to prove that the product of any two consecutive integers is either a multiple of 3 or 2 more than a multiple of 3. The student writes:\n\n\"The product is $n(n + 1)$.\n\nIf $n = 3k$, then $n(n + 1) = 3k(3k + 1)$, which is a multiple of 3.\n\nIf $n = 3k + 1$, then $n(n + 1) = (3k + 1)(3k + 2) = 9k^2 + 6k + 2 = 3(3k^2 + 2k) + 2$, which is 2 more than a multiple of 3.\n\nSo the statement is true.\"\n\n(a) Identify the algebraic error in the student's working and correct it. **(2)**\n\n(b) Show the calculation and the statements needed to complete the proof. **(3)**",
          steps: [["The error is in the expansion of $(3k + 1)(3k + 2)$: the term in $k$ is $6k + 3k = 9k$, not $6k$.", "B1", "Point to the line and to the term"],
            ["$(3k + 1)(3k + 2) = 9k^2 + 9k + 2 = 3(3k^2 + 3k) + 2$, still 2 more than a multiple of 3.", "B1", "Correct it through to the end of the case"],
            ["The case $n = 3k + 2$ is missing: $n(n + 1) = (3k + 2)(3k + 3)$", "M1", "Remainder 2 has not been looked at"],
            ["$= 3(3k + 2)(k + 1)$, a multiple of 3.", "A1", "Take the 3 out: no need to expand"],
            ["Every integer is $3k$, $3k + 1$ or $3k + 2$, so the statement is true for any two consecutive integers.", "A1", "The student never said that the cases were complete"]] },
        { v: "D", t: "Show that something is impossible", m: 3,
          q: "Pens are sold only in packs of 4 and packs of 7. Use proof by exhaustion to show that it is not possible to buy exactly 17 pens.",
          steps: [["Consider the number of packs of 7. Since $3 \\times 7 = 21 > 17$, it can only be 0, 1 or 2.", "M1", "Choose the thing with the fewest cases, and say why the list stops"],
            ["The pens left to buy in packs of 4 would be 17, 10 or 3.", "A1", "$17 - 0$, $17 - 7$, $17 - 14$"],
            ["None of 17, 10 and 3 is a multiple of 4. These are all the cases, so it is not possible to buy exactly 17 pens.", "A1", "Each case fails, and there are no others"]] }
      ]
    }, {
      id: "m.counter-example",
      rules: ["One case that breaks the statement is a complete disproof. Give the value and the arithmetic, and say what it shows.",
        "Try the awkward values first: 0, 1, negatives, fractions between 0 and 1, two equal numbers.",
        "The counter-example must satisfy the conditions of the statement. If it says \"$n$ is a positive integer\", $n = -1$ does not count.",
        "\"Sometimes true\" needs one value that works and one that fails, both with working. \"Always\" and \"never\" need a proof.",
        "To show that a number is not prime, write it as a product."],
      traps: [{ text: "Naming the value and stopping: \"$n = 16$\" alone scores nothing without $289 = 17 \\times 17$." },
        { text: "Deciding \"always true\" after trying two or three positive whole numbers." },
        { text: "Giving \"never true\" with one failing example. One failure only rules out \"always\"." }],
      variations: [
        { v: "A", t: "A formula that looks as if it gives primes", m: 2,
          q: "Show, by means of a counter-example, that the statement\n\n\"$n^2 + n + 17$ is a prime number for every natural number $n$\"\n\nis not true.",
          steps: [["Take $n = 16$: $16^2 + 16 + 17 = 289$", "M1", "$n^2 + n = n(n + 1)$, so with $n = 16$ (or 17) every term has a factor 17"],
            ["$289 = 17 \\times 17$, which is not prime, so the statement is not true.", "A1", "The factorisation proves that it is not prime"]],
          trap: "The formula gives primes for every $n$ from 1 to 15. Trying small values never finds the counter-example: look for a value that forces a factor." },
        { v: "B", t: "Always, sometimes or never: two claims", m: 5,
          q: "For each statement, decide whether it is always true, sometimes true or never true, giving a full justification.\n\n(i) $(a + b)^2 = a^2 + b^2$, where $a$ and $b$ are real numbers. **(2)**\n\n(ii) $x^2 + 6x + 10 < 1$, where $x$ is a real number. **(3)**",
          steps: [["(i) $a = 0$, $b = 3$: $9 = 9$, true. $a = 1$, $b = 1$: $4 \\ne 2$, false.", "M1", "One of each, with the values worked out"],
            ["So the statement is sometimes true (it holds only when $ab = 0$).", "A1", "The two sides differ by $2ab$"],
            ["(ii) $x^2 + 6x + 10 = (x + 3)^2 + 1$", "M1", "A claim about all real $x$ needs the completed square"],
            ["$(x + 3)^2 \\ge 0$, so $x^2 + 6x + 10 \\ge 1$ for all real $x$.", "A1", "The smallest possible value is 1"],
            ["It can never be less than 1, so the statement is never true.", "A1", "\"Never\" is a claim about every $x$, so it took a proof"]] },
        { v: "C", t: "A claim about a trigonometric graph", m: 2,
          q: "A student claims that $\\sin 2x \\le 2\\sin x$ for all real values of $x$, where $x$ is measured in radians. Show, by means of a counter-example, that the claim is false.",
          steps: [["Take $x = \\dfrac{3\\pi}{2}$: $\\sin 2x = \\sin 3\\pi = 0$ and $2\\sin x = 2 \\times (-1) = -2$", "M1", "Look where $\\sin x$ is negative: the right side is then as low as it goes"],
            ["$0 \\le -2$ is false, so the claim is false.", "A1", "Say which way the inequality fails. Any correct value scores, e.g. $x = -1$"]],
          trap: "The claim is true for every acute $x$, so checking \"nice\" angles in the first quadrant proves nothing." },
        { v: "D", t: "Break the claim, then prove a safer one", m: 4,
          q: "(a) Show, by means of a counter-example, that the statement \"if $a > b$ then $a^2 > b^2$\" is not true for all real numbers $a$ and $b$. **(1)**\n\n(b) Prove that the statement is true when $a$ and $b$ are both positive. **(3)**",
          steps: [["$a = 1$, $b = -4$: $1 > -4$, but $a^2 = 1$ and $b^2 = 16$, so $a^2 < b^2$.", "B1", "A negative $b$ of greater size"],
            ["$a^2 - b^2 = (a - b)(a + b)$", "M1", "To prove $a^2 > b^2$, show that the difference is positive"],
            ["$a > b$, so $a - b > 0$. Both are positive, so $a + b > 0$.", "A1", "One reason for each bracket"],
            ["The product of two positive numbers is positive, so $a^2 - b^2 > 0$ and $a^2 > b^2$.", "A1", "This is where $a, b > 0$ was used: in part (a) $a + b$ was negative"]] }
      ]
    }, {
      id: "m.proof-contradiction",
      rules: ["The first line is the assumption: the exact opposite of the claim, in words. \"Assume that $\\sqrt2$ is rational\" is a B1 on its own.",
        "Get the opposite right. \"There are no integers such that…\" becomes \"there are integers such that…\"; \"at least one\" becomes \"none\".",
        "For irrationality, write $\\frac{p}{q}$ with $p$ and $q$ integers and **no common factor**. Without those words there is nothing to contradict.",
        "Integer equations: factorise, list every factor pair, and rule out each one with a reason.",
        "Finish with both sentences: what the contradiction is, and that the original statement must therefore be true."],
      traps: [{ text: "Reaching the contradiction and stopping. \"This is a contradiction, so the assumption is false and the statement is true\" is the last mark." },
        { text: "Leaving out a factor pair, or not saying why a pair is impossible. Each one is part of the proof." },
        { text: "Using the same letter for two different integers, as in $p = 2k + 1$ and $q = 2k + 1$: that proves the result only when $p = q$." }],
      variations: [
        { v: "A", t: "$\\sqrt2$ is irrational", m: 6,
          q: "Prove, by contradiction, that $\\sqrt2$ is irrational.",
          steps: [["Assume that $\\sqrt2$ is rational. Then $\\sqrt2 = \\dfrac{p}{q}$, where $p$ and $q$ are integers with no common factor.", "B1", "The opposite of the claim, and the condition that will be broken"],
            ["Squaring, $p^2 = 2q^2$, so $p^2$ is even.", "M1", "$2q^2$ is 2 times an integer"],
            ["An odd number squared is odd, so $p$ must be even. Let $p = 2m$.", "A1", "Give the reason that $p^2$ even makes $p$ even"],
            ["$4m^2 = 2q^2 \\Rightarrow q^2 = 2m^2$", "M1", "Substitute back"],
            ["So $q^2$ is even, and therefore $q$ is even.", "A1", "The same reasoning again"],
            ["$p$ and $q$ are both even, so they have a common factor 2. This contradicts the assumption, so $\\sqrt2$ is irrational.", "A1", "Name the contradiction, then conclude"]],
          trap: "Assuming only that $\\sqrt2 = \\frac{p}{q}$. If $p$ and $q$ may share factors, finding that both are even contradicts nothing." },
        { v: "B", t: "Rational times irrational", m: 4,
          q: "The number $x$ is irrational and the number $r$ is rational, with $r \\ne 0$. Prove, by contradiction, that $rx$ is irrational.",
          steps: [["Assume that $rx$ is rational, so $rx = \\dfrac{a}{b}$ for integers $a$ and $b$, $b \\ne 0$.", "B1", "The opposite of the claim, written with integers"],
            ["$r = \\dfrac{c}{d}$ for integers $c$ and $d$, both non-zero, so $x = \\dfrac{a}{b} \\div \\dfrac{c}{d} = \\dfrac{ad}{bc}$", "M1", "New letters for $r$. $c \\ne 0$ because $r \\ne 0$: that is what allows the division"],
            ["$ad$ and $bc$ are integers and $bc \\ne 0$, so $x$ is rational.", "A1", "A quotient of integers is the definition of rational"],
            ["This contradicts the fact that $x$ is irrational, so $rx$ is irrational.", "A1", "Name the fact that has been broken"]] },
        { v: "C", t: "No integer solutions: look for a common factor", m: 3,
          q: "Prove, by contradiction, that there are no integers $a$ and $b$ for which $15a + 6b = 1$.",
          steps: [["Assume that there are integers $a$ and $b$ for which $15a + 6b = 1$.", "B1", "\"There are none\" becomes \"there are some\""],
            ["Dividing by 3, $5a + 2b = \\frac13$", "M1", "3 is a factor of both coefficients but not of 1"],
            ["$5a + 2b$ is an integer because $a$ and $b$ are integers, but $\\frac13$ is not. This is a contradiction, so there are no such integers.", "A1", "The contradiction and the conclusion"]] },
        { v: "D", t: "No positive integer solutions: every factor pair", m: 5,
          q: "Prove, by contradiction, that there are no positive integers $x$ and $y$ for which $x^2 - 9y^2 = 18$.",
          steps: [["Assume that there are positive integers $x$ and $y$ for which $x^2 - 9y^2 = 18$.", "B1", "Start with the assumption"],
            ["$(x - 3y)(x + 3y) = 18$", "M1", "The difference of two squares turns it into factor pairs"],
            ["$x + 3y$ is positive, so $x - 3y$ is positive too, and $x + 3y > x - 3y$. The only possibilities are $1 \\times 18$, $2 \\times 9$ and $3 \\times 6$.", "A1", "Say why the brackets are positive and which is the larger"],
            ["Adding the two factors gives $2x = 19$, $2x = 11$ or $2x = 9$.", "M1", "Adding removes $y$: $(x - 3y) + (x + 3y) = 2x$"],
            ["In every case $x$ is not an integer. This is a contradiction, so there are no such positive integers.", "A1", "All three cases, then the conclusion"]],
          methods: [{ name: "Every factor pair", rec: true, when: "Always works, and the mark scheme is written for it. The number has few factors.", lines: [["$(x - 3y)(x + 3y) = 18$, both brackets positive", "B1 M1 A1"], ["$2x = 19, 11, 9$: no integer $x$", "M1 A1"]] },
            { name: "Odd and even", when: "When the number has many factor pairs. It takes one idea instead of a list.", lines: [["$(x - 3y)(x + 3y) = 18$", "B1 M1"], ["The brackets differ by $6y$, which is even, so they are both even or both odd", "A1"], ["Both even: the product is a multiple of 4. Both odd: the product is odd. 18 is neither: contradiction", "M1 A1"]] }] },
        { v: "E", t: "An inequality by contradiction", m: 3,
          q: "Prove, by contradiction, that $x + \\dfrac{25}{x} \\ge 10$ for all positive real numbers $x$.",
          steps: [["Assume that there is a positive number $x$ for which $x + \\dfrac{25}{x} < 10$.", "B1", "The opposite of $\\ge$ is $<$, and one such $x$ is enough"],
            ["$x > 0$, so multiplying by $x$ gives $x^2 - 10x + 25 < 0$, that is $(x - 5)^2 < 0$.", "M1", "Multiplying keeps the inequality only because $x$ is positive: say so"],
            ["A square cannot be negative, so this is a contradiction. Hence $x + \\dfrac{25}{x} \\ge 10$ for all positive $x$.", "A1", "Contradiction, then conclusion"]] },
        { v: "F", t: "Infinitely many primes: complete the proof", m: 4,
          q: "The start of a proof by contradiction that there are infinitely many prime numbers is shown.\n\n\"Assume that there are finitely many prime numbers, and let $p_1, p_2, \\ldots, p_n$ be a list of all of them.\n\nLet $N = p_1 p_2 \\ldots p_n + 1$.\"\n\n(a) Complete the proof. **(3)**\n\n(b) A student says that $N$ must itself be a prime number. Use the list $2, 7$ to show that a number formed in this way need not be prime. **(1)**",
          steps: [["Dividing $N$ by any prime in the list leaves remainder 1, so none of $p_1, p_2, \\ldots, p_n$ is a factor of $N$.", "M1", "$N$ is one more than a multiple of each of them"],
            ["$N > 1$, so $N$ has at least one prime factor, and that prime is not in the list.", "A1", "$N$ may be prime itself or may have a smaller prime factor: either gives a new prime"],
            ["This contradicts the assumption that the list contains every prime, so there are infinitely many prime numbers.", "A1", "Contradiction and conclusion"],
            ["$2 \\times 7 + 1 = 15 = 3 \\times 5$, which is not prime.", "B1", "Its prime factors, 3 and 5, are new primes: that is all the proof needs"]],
          trap: "\"So $N$ is prime\" is false in general and loses the accuracy marks." }
      ]
    }],
    practice: [
      [1, 2, "A student writes: \"If $x$ and $y$ are non-zero real numbers and $x > y$, then $\\dfrac1x < \\dfrac1y$.\" Show, by means of a counter-example, that the student's statement is not always true.", ["M1: chooses a positive $x$ and a negative $y$ and works out both reciprocals, e.g. $x = 2$, $y = -1$: $\\frac12$ and $-1$", "A1: states that $\\frac12 > -1$, so the statement is not always true"], { arch: "m.counter-example" }],
      [1, 3, "Prove, using algebra, that the sum of the squares of any three consecutive integers is 2 more than a multiple of 3.", ["M1: a correct general form, e.g. $(n - 1)^2 + n^2 + (n + 1)^2$ or $n^2 + (n + 1)^2 + (n + 2)^2$", "A1: $3n^2 + 2$ (or $3n^2 + 6n + 5 = 3(n^2 + 2n + 1) + 2$)", "A1: states that this is 2 more than a multiple of 3 for every integer $n$"], { arch: "m.proof-deduction" }],
      [1, 3, "Prove, by exhaustion, that every positive cube number less than 200 is either one more or one less than a multiple of 7.", ["M1: lists the cube numbers 1, 8, 27, 64, 125 (at least four correct)", "A1: $1 = 0 + 1$, $8 = 7 + 1$, $27 = 28 - 1$, $64 = 63 + 1$, $125 = 126 - 1$", "A1: states that these are all the positive cube numbers less than 200 ($6^3 = 216$), so the statement is proved"], { arch: "m.proof-exhaustion" }],
      [2, 3, "Five parcels have a total mass of 61 kg. Prove, by contradiction, that at least one of the parcels has a mass greater than 12 kg.", ["B1: assumes that no parcel has a mass greater than 12 kg, i.e. every mass is at most 12 kg", "M1: the total mass is then at most $5 \\times 12 = 60$ kg", "A1: this contradicts the total of 61 kg, so at least one parcel has a mass greater than 12 kg"], { arch: "m.proof-contradiction" }],
      [2, 5, "For each statement, decide whether it is always true, sometimes true or never true. Justify each answer.", [], { parts: [[2, "$2^n > n^2$, where $n$ is a natural number.", ["M1: one value for which it holds and one for which it fails, e.g. $n = 1$: $2 > 1$; $n = 2$: $4 > 4$ is false", "A1: sometimes true (it fails for $n = 2, 3, 4$)"]], [3, "The sum of a rational number and an irrational number is a rational number.", ["M1: supposes that $r + x = s$, with $r$ and $s$ rational and $x$ irrational, and writes $x = s - r$", "A1: the difference of two rational numbers is rational, which contradicts $x$ being irrational", "A1: never true"]]], arch: "m.counter-example" }],
      [2, 6, "The numbers $p$, $q$ and $r$ are real.", [], { parts: [[2, "Prove that $p^2 + q^2 \\ge 2pq$.", ["M1: starts from $(p - q)^2 \\ge 0$ and expands", "A1*: $p^2 - 2pq + q^2 \\ge 0 \\Rightarrow p^2 + q^2 \\ge 2pq$"]], [3, "Hence, or otherwise, prove that $p^2 + q^2 + r^2 \\ge pq + qr + rp$.", ["M1: writes the result of (a) for the three pairs, $q^2 + r^2 \\ge 2qr$ and $r^2 + p^2 \\ge 2rp$ as well", "M1: adds the three: $2(p^2 + q^2 + r^2) \\ge 2(pq + qr + rp)$", "A1*: divides by 2 to reach the given result"]], [1, "State the condition on $p$, $q$ and $r$ for the two sides in part (b) to be equal.", ["B1: $p = q = r$"]]], arch: "m.proof-deduction" }],
      [3, 4, "Prove, by contradiction, that $\\log_2 5$ is irrational.", ["B1: assumes that $\\log_2 5 = \\dfrac{p}{q}$, where $p$ and $q$ are positive integers", "M1: writes this without logs: $2^{\\frac{p}{q}} = 5 \\Rightarrow 2^p = 5^q$", "A1: $2^p$ is even and $5^q$ is odd (for positive integers $p$ and $q$)", "A1: an even number cannot equal an odd number, a contradiction; so $\\log_2 5$ is irrational"], { arch: "m.proof-contradiction" }],
      [3, 5, "Prove that $n^4 - n^2$ is a multiple of 12 for every natural number $n$.", ["M1: factorises: $n^2(n - 1)(n + 1)$", "A1: $n - 1$, $n$, $n + 1$ are three consecutive integers, so one of them is a multiple of 3", "M1: considers $n$ even and $n$ odd to find a factor 4", "A1: $n$ even: $n^2$ is a multiple of 4; $n$ odd: $n - 1$ and $n + 1$ are both even, so their product is a multiple of 4", "A1: a multiple of 3 and of 4, so (3 and 4 have no common factor) a multiple of 12 for every $n$"], { arch: "m.proof-deduction" }],
      [3, 6, "It is claimed that there are no positive integers $x$ and $y$ for which\n\n$$(x + 3y)(2x - y) = 22$$", [], { parts: [[2, "Given that $x$ and $y$ are positive integers for which the equation holds, explain why $x + 3y \\ge 4$ and why $2x - y$ must be positive.", ["B1: $x \\ge 1$ and $y \\ge 1$, so $x + 3y \\ge 1 + 3 = 4$", "B1: the product is 22, which is positive, and $x + 3y$ is positive, so $2x - y$ is positive"]], [4, "Hence prove the claim by contradiction.", ["M1: assumes that such integers exist, so the factor pairs possible are $x + 3y = 11$ with $2x - y = 2$, and $x + 3y = 22$ with $2x - y = 1$", "M1: solves one pair of simultaneous equations", "A1: $7x = 17$ and $7x = 25$ (or $x = \\frac{17}{7}$, $y = \\frac{20}{7}$ and $x = \\frac{25}{7}$, $y = \\frac{43}{7}$)", "A1: no integer solution in either case, and there are no other factor pairs with $x + 3y \\ge 4$; a contradiction, so the claim is true"]]], arch: "m.proof-contradiction" }]
    ]
  };

})();

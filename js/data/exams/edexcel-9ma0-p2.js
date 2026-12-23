/* Kurenai OS — js/data/exams/edexcel-9ma0-p2.js
   Edexcel A-level Mathematics (9MA0) Papers 1 and 2, the full Companion (roadmap
   5.8; invariant 130): Pure 3 and 4: coordinate geometry; sequences and series (3.1–3.4, 4.1–4.6).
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
  /* a figure in graph coordinates; q: the same with equal scales, for circles and right angles */
  function g(x, y, axes, items, cap, o) { return Object.assign({ x: x, y: y, w: 460, h: 270, axes: axes, items: items, cap: cap }, o || {}); }
  function q(x, y, axes, items, cap, o) { return Object.assign({ x: x, y: y, aspect: "equal", w: 420, h: 320, axes: Object.assign({ grid: false }, axes), items: items, cap: cap }, o || {}); }

  /* ================= 3.1 Straight lines ================= */
  L["3.1"] = {
    archetypes: [{
      id: "m.straight-lines",
      rules: ["Every line needs a gradient and one point: $y - y_1 = m(x - x_1)$. Write the gradient calculation out, because it carries the method mark.",
        "Perpendicular: $m' = -\\dfrac{1}{m}$. Show the product $-1$ when you have to prove a right angle.",
        "Give the form that is asked for. \"$ax + by + c = 0$ with integers\" means no fractions and everything on one side.",
        "\"Exact area\" means exact lengths. Look for a base on an axis, or two perpendicular sides.",
        "A quick sketch shows which point is which, and whether your intersection is in a sensible place."],
      traps: [{ text: "Reading the gradient of $3x + 2y = 8$ as 3. Make $y$ the subject first: it is $-\\frac32$." },
        { text: "Giving one line where the question says \"find the possible equations\". A length or an area squared has two roots, and both usually count." },
        { text: "Using the gradient of $AB$ for a line that is perpendicular to $AB$." }],
      variations: [
        { v: "A", t: "The perpendicular bisector of a line segment", m: 5,
          q: "The points $A$ and $B$ have coordinates $(-3, 7)$ and $(5, 1)$. Find an equation of the perpendicular bisector of $AB$, giving your answer in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.",
          steps: [["Midpoint of $AB$: $\\left(\\dfrac{-3 + 5}{2}, \\dfrac{7 + 1}{2}\\right) = (1, 4)$", "B1", "\"Bisector\" gives the point the line goes through"],
            ["Gradient of $AB = \\dfrac{1 - 7}{5 - (-3)} = -\\dfrac34$", "M1", "Change in $y$ over change in $x$, points in the same order"],
            ["Perpendicular gradient $= \\dfrac43$", "M1", "\"Perpendicular\" gives the gradient: flip it and change the sign"],
            ["$y - 4 = \\dfrac43(x - 1)$", "A1", "Any correct form scores here"],
            ["$3y - 12 = 4x - 4 \\Rightarrow 4x - 3y + 8 = 0$", "A1", "Any integer multiple is accepted", q([-5, 8], [-1, 9], { xt: [], yt: [] }, [{ line: [[-3, 7], [5, 1]] }, { fn: "(4*x+8)/3", from: -2.7, to: 4.5, c: "accent3", label: "4x − 3y + 8 = 0", at: 3.2, pos: "e" }, { pt: [-3, 7], label: "A", pos: "w" }, { pt: [5, 1], label: "B", pos: "e" }, { pt: [1, 4], label: "(1, 4)", pos: "w" }, { rangle: [[1, 4], [5, 1], [4, 8]] }], "Every point of the green line is the same distance from $A$ and from $B$.")]],
          trap: "The bisector goes through the midpoint, not through $A$ or $B$." },
        { v: "B", t: "Prove a right angle, then use it", m: 7,
          q: "The points $P(-2, -1)$, $Q(4, 3)$ and $R(2, 6)$ are the vertices of a triangle.\n\n(a) Show that angle $PQR$ is a right angle. **(3)**\n\n(b) Find the exact area of triangle $PQR$. **(3)**\n\n(c) The point $S$ is such that $PQRS$ is a rectangle. Write down the coordinates of $S$. **(1)**",
          steps: [["Gradient of $PQ = \\dfrac{3 - (-1)}{4 - (-2)} = \\dfrac23$ and gradient of $QR = \\dfrac{6 - 3}{2 - 4} = -\\dfrac32$", "M1 A1", "The two sides that meet at $Q$"],
            ["$\\dfrac23 \\times \\left(-\\dfrac32\\right) = -1$, so $PQ$ is perpendicular to $QR$ and angle $PQR$ is a right angle.", "A1*", "The product and the conclusion are both needed"],
            ["$PQ = \\sqrt{6^2 + 4^2} = \\sqrt{52}$ and $QR = \\sqrt{(-2)^2 + 3^2} = \\sqrt{13}$", "M1 A1", "The two perpendicular sides are the base and the height"],
            ["Area $= \\dfrac12 \\times 2\\sqrt{13} \\times \\sqrt{13} = 13$", "A1", "$\\sqrt{52} = 2\\sqrt{13}$, so the surds multiply away"],
            ["$S$ is $(-4, 2)$", "B1", "From $R$ to $S$ is the same step as from $Q$ to $P$: 6 left, 4 down", q([-6, 7], [-3, 8], { xt: [], yt: [] }, [{ poly: [[-2, -1], [4, 3], [2, 6]], fill: "accent", alpha: 0.12, close: true }, { line: [[2, 6], [-4, 2]], c: "muted", dash: true }, { line: [[-4, 2], [-2, -1]], c: "muted", dash: true }, { pt: [-2, -1], label: "P", pos: "s" }, { pt: [4, 3], label: "Q", pos: "e" }, { pt: [2, 6], label: "R", pos: "n" }, { pt: [-4, 2], label: "S", pos: "w" }, { rangle: [[4, 3], [-2, -1], [2, 6]] }], "The letters go round the rectangle in order, so $S$ is opposite $Q$.")]],
          methods: [
            { name: "Gradients", rec: true, when: "A right angle is wanted and the points are given: two gradients and one product.", lines: [["$m_{PQ} = \\dfrac23$, $m_{QR} = -\\dfrac32$", "M1 A1"], ["Product $-1$, so the angle at $Q$ is $90°$", "A1"], ["$PQ = \\sqrt{52}$, $QR = \\sqrt{13}$", "M1 A1"], ["Area $= 13$", "A1"], ["$S(-4, 2)$", "B1"]] },
            { name: "Pythagoras", when: "You need the lengths for a later part anyway, as here.", lines: [["$PQ^2 = 52$, $QR^2 = 13$, $PR^2 = 4^2 + 7^2 = 65$", "M1 A1"], ["$52 + 13 = 65$, so the angle opposite $PR$ is $90°$", "A1"], ["$PQ = \\sqrt{52}$, $QR = \\sqrt{13}$ are the perpendicular sides", "M1 A1"], ["Area $= 13$", "A1"], ["$S(-4, 2)$", "B1"]], slip: "The right angle is opposite the longest side: name it." }] },
        { v: "C", t: "An unknown constant fixed by perpendicular or parallel", m: 5,
          q: "The line $l_1$ has equation $2x + ky = 7$ and the line $l_2$ has equation $(k - 1)x + 3y = 4$, where $k$ is a constant, $k \\neq 0$.\n\n(a) Find the value of $k$ for which $l_1$ and $l_2$ are perpendicular. **(3)**\n\n(b) Find the values of $k$ for which $l_1$ and $l_2$ are parallel. **(2)**",
          steps: [["Gradient of $l_1$ is $-\\dfrac2k$; gradient of $l_2$ is $-\\dfrac{k - 1}{3}$", "B1", "Make $y$ the subject in each"],
            ["Perpendicular: $\\left(-\\dfrac2k\\right)\\left(-\\dfrac{k - 1}{3}\\right) = -1 \\Rightarrow 2(k - 1) = -3k$", "M1", "Product of the gradients is $-1$"],
            ["$5k = 2 \\Rightarrow k = \\dfrac25$", "A1", ""],
            ["Parallel: $\\dfrac2k = \\dfrac{k - 1}{3} \\Rightarrow k^2 - k - 6 = 0$", "M1", "Equal gradients, cross-multiplied"],
            ["$(k - 3)(k + 2) = 0 \\Rightarrow k = 3$ or $k = -2$", "A1", "Both. For $k = 3$ the lines are $2x + 3y = 7$ and $2x + 3y = 4$: parallel, not the same line"]] },
        { v: "D", t: "An area with the axes fixes the line", m: 4,
          q: "The line $l$ has gradient 3. It crosses the $x$-axis at $A$ and the $y$-axis at $B$. The area of triangle $OAB$, where $O$ is the origin, is 24. Find the two possible equations of $l$.",
          steps: [["$l$ is $y = 3x + c$, so $B$ is $(0, c)$ and $A$ is $\\left(-\\dfrac c3, 0\\right)$", "B1", "Name the unknown and write both intercepts in terms of it"],
            ["Area $= \\dfrac12 \\times \\dfrac{|c|}{3} \\times |c| = \\dfrac{c^2}{6}$", "M1", "Lengths are positive whatever the sign of $c$"],
            ["$\\dfrac{c^2}{6} = 24 \\Rightarrow c^2 = 144$", "M1", ""],
            ["$c = \\pm 12$: $y = 3x + 12$ or $y = 3x - 12$", "A1", "One line cuts off a triangle in the second quadrant, the other in the fourth"]],
          trap: "\"Two possible equations\" tells you to keep $\\pm$ when you take the square root." },
        { v: "E", t: "Points on a line at a given distance", m: 5,
          q: "The line $l$ has equation $y = \\dfrac12 x + 3$. The point $A(2, 4)$ lies on $l$. The point $B$ also lies on $l$, and $AB = 3\\sqrt5$. Find the possible coordinates of $B$.",
          steps: [["Let $B$ be $\\left(x, \\dfrac12 x + 3\\right)$. $AB^2 = (x - 2)^2 + \\left(\\dfrac12 x - 1\\right)^2$", "M1", "$\\left(\\frac12 x + 3\\right) - 4 = \\frac12 x - 1$"],
            ["$(x - 2)^2 + \\dfrac14(x - 2)^2 = 45$", "A1", "$\\frac12 x - 1 = \\frac12(x - 2)$, and $\\left(3\\sqrt5\\right)^2 = 45$"],
            ["$(x - 2)^2 = 36 \\Rightarrow x - 2 = \\pm 6$", "M1", "No need to expand: take the square root"],
            ["$x = 8$ or $x = -4$", "A1", ""],
            ["$B$ is $(8, 7)$ or $(-4, 1)$", "A1", "Substitute back into the line, not into the squared equation"]],
          methods: [
            { name: "Algebra with distance", rec: true, when: "Always works, whatever the numbers.", lines: [["$(x - 2)^2 + \\left(\\frac12 x - 1\\right)^2$", "M1"], ["$= 45$", "A1"], ["$(x - 2)^2 = 36$", "M1"], ["$x = 8, -4$", "A1"], ["$(8, 7)$, $(-4, 1)$", "A1"]] },
            { name: "Steps along the gradient", when: "The gradient is a simple fraction: count how many gradient triangles fit.", lines: [["Gradient $\\frac12$: a step of 2 across, 1 up has length $\\sqrt5$", "M1"], ["$3\\sqrt5$ is 3 steps: 6 across, 3 up", "A1"], ["From $(2, 4)$ go both ways: $(2 \\pm 6, 4 \\pm 3)$", "M1"], ["$x = 8$ or $-4$", "A1"], ["$(8, 7)$, $(-4, 1)$", "A1"]], slip: "Go both ways along the line." }] }
      ]
    }, {
      id: "m.linear-model",
      rules: ["Decide which variable is \"$x$\": it is the one the other depends on (time, distance, price, visits).",
        "Two readings give the gradient; one reading gives the constant. Write the model with the letters in the question.",
        "Gradient in context: a rate, with units and a direction (\"falls by 0.1 cm each minute\"). Intercept in context: the value when the input is 0.",
        "To judge a model: work out what it predicts, compare with the given fact, then say whether it is suitable and which way it is out.",
        "A limitation must be about the situation: the rate may change, or the model gives an impossible value outside a range."],
      traps: [{ text: "Saying \"the model is good\" without a number. The comparison is where the marks are." },
        { text: "Interpreting the gradient as \"how much there is\". It is how much it changes for each extra unit." },
        { text: "Answering \"how many whole visits\" with 12.4, or rounding it the wrong way." }],
      variations: [
        { v: "A", t: "Two readings, an interpretation and a prediction", m: 7,
          q: "A candle burns at a steady rate. 30 minutes after it is lit its height is 21.5 cm, and 75 minutes after it is lit its height is 17 cm. The height, $h$ cm, of the candle $t$ minutes after it is lit is modelled by a linear equation.\n\n(a) Find an equation linking $h$ and $t$. **(3)**\n\n(b) Interpret, in context, the two constants in your equation. **(2)**\n\n(c) Find, according to the model, the time for which the candle burns. **(2)**",
          steps: [["Gradient $= \\dfrac{17 - 21.5}{75 - 30} = -0.1$", "M1", "$t$ goes across, $h$ goes up"],
            ["$h - 17 = -0.1(t - 75)$", "M1", "Either reading will do"],
            ["$h = 24.5 - 0.1t$", "A1", "Check with the other reading: $24.5 - 3 = 21.5$"],
            ["The candle was 24.5 cm tall when it was lit.", "B1", "Value at $t = 0$, with units"],
            ["Its height falls by 0.1 cm each minute.", "B1", "A rate: amount, unit, per unit of time"],
            ["$24.5 - 0.1t = 0$", "M1", "Burnt out means height 0"],
            ["$t = 245$ minutes (4 hours 5 minutes)", "A1", ""]] },
        { v: "B", t: "Does a third reading support the model?", m: 6,
          q: "On a mountain the air temperature is 12.6 °C at a height of 400 m and 7.4 °C at a height of 1200 m. The temperature, $T$ °C, at a height of $h$ metres is modelled by $T = a - bh$, where $a$ and $b$ are constants.\n\n(a) Find the value of $a$ and the value of $b$. **(3)**\n\nThe temperature at the summit, at a height of 3000 m, is $-4.1$ °C.\n\n(b) Use this information to evaluate the suitability of the model. **(3)**",
          steps: [["$b = \\dfrac{12.6 - 7.4}{1200 - 400} = \\dfrac{5.2}{800}$", "M1", "The minus sign is already in the model, so $b$ is positive"],
            ["$b = 0.0065$", "A1", "The temperature falls 6.5 °C for each kilometre climbed"],
            ["$12.6 = a - 0.0065 \\times 400 \\Rightarrow a = 15.2$", "A1", ""],
            ["At $h = 3000$ the model gives $T = 15.2 - 19.5$", "M1", "Put the new input in"],
            ["$T = -4.3$ °C", "A1", ""],
            ["This is within 0.2 °C of the measured $-4.1$ °C, so the model is suitable, even well above the heights used to build it.", "A1", "Compare, then a verdict: both are needed"]],
          trap: "\"It is not exactly equal, so the model is wrong\" is not a verdict. Models are judged by how close they are." },
        { v: "C", t: "Build one model, then compare it with another", m: 6,
          q: "A climbing wall sells two passes. With the Blue pass, the total cost, £$C$, is a linear function of the number of visits, $v$: 6 visits cost £49 in total and 15 visits cost £76 in total. With the Green pass there is no joining fee and each visit costs £5.50.\n\n(a) Find an equation for $C$ in terms of $v$ for the Blue pass. **(3)**\n\n(b) Find the least number of visits for which the Blue pass is cheaper than the Green pass. **(3)**",
          steps: [["$m = \\dfrac{76 - 49}{15 - 6} = 3$", "M1", "£3 for each visit"],
            ["$C - 49 = 3(v - 6)$", "M1", ""],
            ["$C = 3v + 31$", "A1", "A joining fee of £31"],
            ["Blue is cheaper when $3v + 31 < 5.5v$", "M1", "Write the comparison as an inequality"],
            ["$31 < 2.5v \\Rightarrow v > 12.4$", "A1", ""],
            ["The least number of visits is 13.", "A1", "Visits are whole numbers. Check: 13 visits cost £70 against £71.50"]] },
        { v: "D", t: "A linear demand model that makes a quadratic", m: 9,
          q: "A theatre finds that when tickets cost £18 each it sells 420 tickets, and when tickets cost £26 each it sells 300. The number of tickets sold, $n$, is modelled as a linear function of the price, £$p$.\n\n(a) Show that $n = 690 - 15p$. **(3)**\n\n(b) Find the price that gives the greatest income from ticket sales, and find this greatest income. **(4)**\n\n(c) State, with a reason, the range of prices for which the model can be valid. **(2)**",
          steps: [["$m = \\dfrac{300 - 420}{26 - 18} = -15$", "M1", "15 fewer tickets for each extra pound"],
            ["$n - 420 = -15(p - 18)$", "M1", ""],
            ["$n = 420 - 15p + 270 = 690 - 15p$", "A1*", "Show the expansion: the answer is printed"],
            ["Income $R = pn = 690p - 15p^2$", "M1", "Price $\\times$ number sold"],
            ["$R = -15\\left(p^2 - 46p\\right) = -15(p - 23)^2 + 7935$", "M1", "Complete the square, or differentiate: $690 - 30p = 0$"],
            ["The best price is £23", "A1", ""],
            ["The greatest income is £7935", "A1", "$23 \\times 345$"],
            ["The number of tickets cannot be negative, so $690 - 15p \\ge 0$", "M1", "Say what would go wrong"],
            ["$0 < p \\le 46$", "A1", "Accept $0 \\le p \\le 46$, or strict inequalities"]] }
      ]
    }],
    practice: [
      [1, 3, "Find an equation of the straight line that passes through the points $(-4, 9)$ and $(6, 4)$. Give your answer in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.", ["M1: gradient $\\dfrac{4 - 9}{6 - (-4)} = -\\dfrac12$", "M1: $y - 4 = -\\dfrac12(x - 6)$ with their gradient and either point", "A1: $x + 2y - 14 = 0$ or any integer multiple"], { arch: "m.straight-lines" }],
      [1, 2, "The line $l$ has equation $5x - 2y + 8 = 0$. Write down the gradient of $l$ and the gradient of any line that is perpendicular to $l$.", ["B1: $\\dfrac52$ oe", "B1ft: $-\\dfrac25$ oe, the negative reciprocal of their first gradient"], { arch: "m.straight-lines" }],
      [2, 4, "The line $l_1$ has equation $y = 2x + 1$ and the line $l_2$ has equation $x + y = 10$. Find the area of the triangle bounded by $l_1$, $l_2$ and the $y$-axis.", ["M1: solves the two equations simultaneously", "A1: the lines meet at $(3, 7)$", "M1: $\\dfrac12 \\times (10 - 1) \\times 3$: the base is on the $y$-axis and the height is the $x$-coordinate of the vertex", "A1: 13.5"], { arch: "m.straight-lines" }],
      [2, 5, "The points $A(1, 2)$, $B(7, 4)$, $C(8, 9)$ and $D(2, 7)$ are the vertices of a quadrilateral. Show that $ABCD$ is a parallelogram but not a rhombus.", ["M1: finds the gradients of a pair of opposite sides, e.g. $AB$ and $DC$", "A1: both $\\dfrac13$, so $AB$ is parallel to $DC$", "A1: $BC$ and $AD$ both have gradient 5, so $ABCD$ is a parallelogram (or: $AB$ and $DC$ are also equal in length)", "M1: finds the lengths of two adjacent sides, $AB = \\sqrt{40}$ and $BC = \\sqrt{26}$ (or shows that the diagonals, gradients 1 and $-\\frac35$, are not perpendicular)", "A1: these are not equal, so $ABCD$ is not a rhombus"], { arch: "m.straight-lines" }],
      [2, 7, "The charge left in a phone battery is $B$% when the phone has been in use for $t$ hours. After 2.5 hours of use the charge is 84% and after 8.5 hours it is 54%. A linear model is used to link $B$ and $t$.", [], { parts: [[3, "Find an equation for $B$ in terms of $t$.", ["M1: gradient $\\dfrac{54 - 84}{8.5 - 2.5} = -5$", "M1: $B - 84 = -5(t - 2.5)$ oe", "A1: $B = 96.5 - 5t$"]], [1, "Give a practical interpretation of the coefficient of $t$ in your equation.", ["B1: the charge falls by 5 percentage points for every hour of use (needs \"falls\" or \"loses\", and \"per hour\")"]], [3, "The battery actually runs out after 17 hours of use. Use this to comment on the suitability of the model.", ["M1: solves $96.5 - 5t = 0$, or finds $B$ when $t = 17$", "A1: $t = 19.3$ hours, or $B = 11.5$", "A1: the model overestimates the battery life by more than 2 hours, so it is not suitable for low charge: the battery loses charge faster later on"]]], arch: "m.linear-model" }],
      [3, 9, "The line $l_1$ has equation $3x + 4y = 10$. The line $l_2$ is perpendicular to $l_1$ and passes through the point $P(8, 9)$. The lines $l_1$ and $l_2$ meet at the point $Q$.", [], { parts: [[3, "Find an equation for $l_2$, giving your answer in the form $ax + by + c = 0$, where $a$, $b$ and $c$ are integers.", ["B1: gradient of $l_1$ is $-\\dfrac34$", "M1: $y - 9 = \\dfrac43(x - 8)$, using the negative reciprocal of their gradient", "A1: $4x - 3y - 5 = 0$ or any integer multiple"]], [2, "Find the coordinates of $Q$.", ["M1: solves $3x + 4y = 10$ and $4x - 3y = 5$ simultaneously", "A1: $(2, 1)$"]], [4, "The point $R$ lies on $l_1$ and the area of triangle $PQR$ is 50. Find the possible coordinates of $R$.", ["M1: $PQ = \\sqrt{6^2 + 8^2} = 10$ and uses $\\dfrac12 \\times PQ \\times QR = 50$, since the angle at $Q$ is a right angle", "A1: $QR = 10$", "M1: finds points of $l_1$ that are 10 from $(2, 1)$, e.g. $(x - 2)^2 + \\dfrac{9}{16}(x - 2)^2 = 100$, or steps of $(4, -3)$ with length 5", "A1: $(10, -5)$ and $(-6, 7)$"]]], arch: "m.straight-lines", fig: q([-8, 13], [-7, 12], { xt: [], yt: [] }, [{ fn: "(10-3*x)/4", from: -8, to: 12, label: "l₁", at: -7, pos: "n" }, { fn: "(4*x-5)/3", from: -1, to: 9.6, c: "accent2", label: "l₂", at: 5, pos: "w" }, { pt: [8, 9], label: "P(8, 9)", pos: "e" }, { pt: [2, 1], label: "Q", pos: "s" }], "The lines $l_1$ and $l_2$.") }],
      [3, 8, "Water is pumped out of tank $A$ at a constant rate. Tank $A$ holds 290 litres 10 minutes after pumping starts and 245 litres 25 minutes after pumping starts. Tank $B$, which is empty, starts to fill from a separate supply 20 minutes after the pumping starts, at a constant rate of 5 litres per minute. The time since pumping started is $t$ minutes.", [], { parts: [[3, "Find an equation for the volume of water, $V_A$ litres, in tank $A$ in terms of $t$, and find the range of values of $t$ for which it can be valid.", ["M1: rate $\\dfrac{245 - 290}{25 - 10} = -3$", "A1: $V_A = 320 - 3t$", "A1: $0 \\le t \\le \\dfrac{320}{3}$ (the volume cannot be negative); accept awrt 107 for the upper limit"]], [3, "Find the time at which the two tanks hold the same volume of water, and find this volume.", ["M1: $V_B = 5(t - 20)$ for $t \\ge 20$", "M1: $320 - 3t = 5(t - 20)$", "A1: $t = 52.5$ minutes, and the volume is 162.5 litres"]], [2, "Find the time at which the two tanks hold 400 litres in total.", ["M1: $320 - 3t + 5(t - 20) = 400$", "A1: $t = 90$ (which is within the range of validity)"]]], arch: "m.linear-model" }]
    ]
  };
})();

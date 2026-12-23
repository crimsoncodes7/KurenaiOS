/* Kurenai OS — js/data/exams/edexcel-9ma0-p3.js
   Edexcel A-level Mathematics (9MA0) Papers 1 and 2, the full Companion (roadmap
   5.8; invariant 130): Pure 5: trigonometry; Pure 10: vectors (5.1–5.9, 10.1–10.5).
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
  /* figures: in graph coordinates; geometry to scale with no axes; the points of an arc (degrees) */
  function g(x, y, axes, items, cap, o) { return Object.assign({ x: x, y: y, w: 460, h: 270, axes: axes, items: items, cap: cap }, o || {}); }
  function geo(x, y, items, cap, o) { return Object.assign({ x: x, y: y, w: 420, h: 250, axes: false, aspect: "equal", items: items, cap: cap }, o || {}); }
  function arcP(cx, cy, r, a, b) { var p = [], i, t; for (i = 0; i <= 48; i++) { t = (a + (b - a) * i / 48) * Math.PI / 180; p.push([+(cx + r * Math.cos(t)).toFixed(3), +(cy + r * Math.sin(t)).toFixed(3)]); } return p; }

  /* ================= 5.1 Sine and cosine rules, radians, arcs and sectors ================= */
  L["5.1"] = {
    archetypes: [{
      id: "m.sectors",
      rules: ["$s = r\\theta$ and $A = \\frac12 r^2\\theta$ are not in the formula booklet, and they work only with $\\theta$ in radians.",
        "Write down the pieces first: which sectors, triangles and segments are added, which are taken away. That plan is the method mark.",
        "Segment $= \\frac12 r^2(\\theta - \\sin\\theta)$: sector minus triangle. The angle is the one at the centre.",
        "A perimeter is every edge you would walk along: arcs, radii and chords. Trace the outline with a finger.",
        "\"Exact\" means the answer keeps its $\\pi$ and its surds. Round only when the question names an accuracy."],
      traps: [{ text: "Putting degrees into $r\\theta$ or $\\frac12 r^2\\theta$. An arc longer than the whole circumference is the warning sign." },
        { text: "Leaving the two radii out of the perimeter of a sector, or using the arc when the edge is the chord." },
        { text: "Working out $\\sin\\theta$ with the calculator in degree mode after finding $\\theta$ in radians." }],
      variations: [
        { v: "A", t: "Radius and angle from the arc and the area", m: 4,
          q: "A sector of a circle has radius $r$ cm and angle $\\theta$ radians. The length of its arc is $14.4$ cm and its area is $86.4$ cm$^2$. Find the value of $r$ and the value of $\\theta$.",
          steps: [["$r\\theta = 14.4$ and $\\frac12 r^2\\theta = 86.4$", "M1", "Both formulae, each set equal to its value"],
            ["$\\frac12 r(r\\theta) = 86.4 \\Rightarrow 7.2r = 86.4$", "M1", "Replace $r\\theta$ by 14.4. Dividing one equation by the other does the same job"],
            ["$r = 12$", "A1", ""],
            ["$\\theta = \\dfrac{14.4}{12} = 1.2$", "A1", "Under $2\\pi$, so a possible sector"]] },
        { v: "B", t: "Area and perimeter of a segment", m: 6,
          q: "The figure shows a circle with centre $O$ and radius 9 cm. The chord $AB$ is such that angle $AOB = \\dfrac{5\\pi}{6}$ radians. The shaded region is the minor segment cut off by $AB$.\n\n(a) Find the exact area of the shaded segment. **(3)**\n\n(b) Find the perimeter of the shaded segment, giving your answer to 3 significant figures. **(3)**",
          fig: geo([-10.5, 10.5], [-10, 10.5], [{ circle: [0, 0, 9] }, { poly: arcP(0, 0, 9, 15, 165), fill: "accent", c: "accent", alpha: 0.22 }, { line: [[0, 0], [8.693, 2.329]], label: "9 cm", loff: 12 }, { line: [[0, 0], [-8.693, 2.329]] }, { pt: [0, 0], label: "O", pos: "s" }, { pt: [8.693, 2.329], label: "A", pos: "e" }, { pt: [-8.693, 2.329], label: "B", pos: "w" }], "Angle $AOB = \\frac{5\\pi}{6}$.", { h: 270 }),
          steps: [["(a) Sector $= \\frac12 \\times 9^2 \\times \\dfrac{5\\pi}{6}$", "M1", "$\\frac12 r^2\\theta$"],
            ["(a) Segment $= \\frac12 \\times 81\\left(\\dfrac{5\\pi}{6} - \\sin\\dfrac{5\\pi}{6}\\right)$", "M1", "Take away the triangle $\\frac12 r^2\\sin\\theta$"],
            ["(a) $= \\dfrac{135\\pi}{4} - \\dfrac{81}{4}$ cm$^2$", "A1", "$\\sin\\frac{5\\pi}{6} = \\frac12$. Any exact equivalent"],
            ["(b) Arc $= 9 \\times \\dfrac{5\\pi}{6} = 7.5\\pi$", "B1", ""],
            ["(b) Chord $AB = 2 \\times 9\\sin\\dfrac{5\\pi}{12}$", "M1", "Split the isosceles triangle in half; the cosine rule is just as good"],
            ["(b) Perimeter $= 7.5\\pi + 17.386\\ldots = 40.9$ cm", "A1", "awrt 40.9"]],
          trap: "The perimeter of a segment has no radii in it: one arc and one chord." },
        { v: "C", t: "Region between two tangents and a circle", m: 5,
          q: "The figure shows a circle with centre $O$ and radius 6 cm. The lines $TA$ and $TB$ are tangents to the circle at $A$ and $B$, and angle $AOB = \\dfrac{2\\pi}{3}$ radians. The shaded region $R$ is bounded by $TA$, $TB$ and the minor arc $AB$. Find the exact area of $R$.",
          fig: geo([-6.8, 13.2], [-6.8, 6.8], [{ poly: [[3, 5.196], [12, 0], [3, -5.196]].concat(arcP(0, 0, 6, -60, 60)), fill: "accent", c: "accent", alpha: 0.22 }, { circle: [0, 0, 6] }, { line: [[0, 0], [3, 5.196]], label: "6 cm", loff: -14 }, { line: [[0, 0], [3, -5.196]] }, { rangle: [[3, 5.196], [0, 0], [12, 0]] }, { rangle: [[3, -5.196], [0, 0], [12, 0]] }, { pt: [0, 0], label: "O", pos: "w" }, { pt: [3, 5.196], label: "A", pos: "n" }, { pt: [3, -5.196], label: "B", pos: "s" }, { pt: [12, 0], label: "T", pos: "e" }, { text: [8.3, 0], t: "R", b: true, pos: "c" }], "Tangents from $T$ touch the circle at $A$ and $B$."),
          steps: [["$OA \\perp TA$ and angle $AOT = \\dfrac{\\pi}{3}$, so $TA = 6\\tan\\dfrac{\\pi}{3}$", "M1", "A tangent meets the radius at a right angle; $OT$ is the line of symmetry"],
            ["$TA = 6\\sqrt3$", "A1", ""],
            ["Kite $OATB = 2 \\times \\frac12 \\times 6 \\times 6\\sqrt3 = 36\\sqrt3$", "M1", "Two right-angled triangles"],
            ["$R = 36\\sqrt3 - \\frac12 \\times 6^2 \\times \\dfrac{2\\pi}{3}$", "M1", "Kite minus sector"],
            ["$R = 36\\sqrt3 - 12\\pi$ cm$^2$", "A1", "About $24.7$: smaller than the kite's $62.4$, as it should be"]] },
        { v: "D", t: "A band between two arcs", m: 6,
          q: "A windscreen wiper turns through an angle of $\\theta$ radians about a fixed point $O$. The rubber blade clears the region between two arcs with centre $O$, of radii 15 cm and 55 cm. The area cleared is $2940$ cm$^2$.\n\n(a) Find the value of $\\theta$. **(3)**\n\n(b) Find the perimeter of the region that is cleared. **(3)**",
          steps: [["(a) Area $= \\frac12 \\times 55^2\\theta - \\frac12 \\times 15^2\\theta$", "M1", "Large sector minus small sector, same angle"],
            ["(a) $1400\\theta = 2940$", "M1", "$\\frac12(3025 - 225) = 1400$"],
            ["(a) $\\theta = 2.1$", "A1", ""],
            ["(b) Arcs: $55 \\times 2.1 + 15 \\times 2.1$", "M1", "Both arcs are edges of the region"],
            ["(b) Straight edges: $2 \\times (55 - 15) = 80$", "B1", "The gap between the radii, twice"],
            ["(b) Perimeter $= 147 + 80 = 227$ cm", "A1", ""]],
          trap: "$\\frac12(55 - 15)^2\\theta$ is not the area. Square each radius, then subtract." }
      ]
    }, {
      id: "m.sine-cosine-rule",
      rules: ["Label the triangle, each side opposite its angle. Two sides and the angle between them, or three sides: cosine rule. A side with its opposite angle: sine rule.",
        "$\\sin C = k$ gives two angles, $C$ and $180° - C$. Keep both until the angle sum, the longest side or the wording rules one out.",
        "Area $= \\frac12 ab\\sin C$, with $C$ between the two sides. It is not in the booklet; the sine and cosine rules are.",
        "Bearings go clockwise from north. Draw a north line at every point and find the angle inside the triangle before using a rule.",
        "Keep full calculator values between parts and round once, at the end."],
      traps: [{ text: "Missing the obtuse angle after the sine rule, or giving it when the diagram or the longest side shows an acute one." },
        { text: "Using $\\frac12 ab\\sin C$ or $-2ab\\cos C$ with an angle that is not between the two sides." },
        { text: "Working out $a^2 + b^2 - 2ab\\cos C$ as $(a^2 + b^2 - 2ab)\\cos C$. The $\\cos C$ multiplies only the last term." }],
      variations: [
        { v: "A", t: "The ambiguous case: both triangles exist", m: 6,
          q: "In triangle $ABC$, $AB = 11$ cm, $BC = 8$ cm and angle $BAC = 40°$.\n\n(a) Find the two possible sizes of angle $ACB$, giving each answer to one decimal place. **(3)**\n\n(b) Find the difference between the areas of the two possible triangles, giving your answer to 3 significant figures. **(3)**",
          steps: [["(a) $\\dfrac{\\sin C}{11} = \\dfrac{\\sin 40°}{8}$", "M1", "$C$ is opposite $AB = 11$; the $40°$ is opposite $BC = 8$"],
            ["(a) $\\sin C = 0.8838\\ldots$, so $C = 62.1°$", "A1", ""],
            ["(a) or $C = 180° - 62.1° = 117.9°$", "A1ft", "$40° + 117.9° < 180°$, so this triangle exists as well"],
            ["(b) Angle $B$ is $77.89\\ldots°$ or $22.10\\ldots°$", "M1", "$140° - C$ in each case"],
            ["(b) Areas: $\\frac12 \\times 11 \\times 8\\sin B = 43.02\\ldots$ and $16.55\\ldots$", "M1", "$B$ is between the two known sides"],
            ["(b) Difference $= 26.5$ cm$^2$", "A1", "awrt 26.5"]] },
        { v: "B", t: "Algebraic sides and an angle of $120°$", m: 6,
          q: "The sides of a triangle have lengths $(x - 1)$ cm, $(x + 1)$ cm and $(2x - 1)$ cm. The angle opposite the side of length $(2x - 1)$ cm is $120°$.\n\n(a) Show that $x^2 - 4x = 0$. **(3)**\n\n(b) Hence find the exact area of the triangle. **(3)**",
          steps: [["(a) $(2x - 1)^2 = (x - 1)^2 + (x + 1)^2 - 2(x - 1)(x + 1)\\cos 120°$", "M1", "Cosine rule on the side opposite $120°$"],
            ["(a) $4x^2 - 4x + 1 = 2x^2 + 2 + (x^2 - 1)$", "A1", "$\\cos 120° = -\\frac12$, so the last term is added"],
            ["(a) $x^2 - 4x = 0$", "A1*", "Every line shown"],
            ["(b) $x(x - 4) = 0$, so $x = 4$; $x = 0$ would make a side negative", "B1", "Reject it with a reason"],
            ["(b) Area $= \\frac12 \\times 3 \\times 5 \\times \\sin 120°$", "M1", "The sides are 3, 5 and 7; $120°$ is between 3 and 5"],
            ["(b) $= \\dfrac{15\\sqrt3}{4}$ cm$^2$", "A1", ""]] },
        { v: "C", t: "Two legs of a journey: distance and bearing", m: 6,
          q: "A drone flies 12 km from $P$ to $Q$ on a bearing of $065°$. It then flies 9 km from $Q$ to $R$ on a bearing of $160°$.\n\n(a) Show that angle $PQR = 85°$. **(1)**\n\n(b) Find the distance $PR$, to 3 significant figures. **(2)**\n\n(c) Find the bearing of $R$ from $P$, to the nearest degree. **(3)**",
          steps: [["(a) The bearing of $P$ from $Q$ is $065° + 180° = 245°$, and $245° - 160° = 85°$", "B1", "The angle between the directions from $Q$ to $P$ and from $Q$ to $R$", geo([-3, 18], [-6, 10], [{ line: [[0, 0], [0, 5]], c: "muted", arrow: true, label: "N", lpos: 1, loff: -12 }, { line: [[10.876, 5.071], [10.876, 9.5]], c: "muted", arrow: true, label: "N", lpos: 1, loff: -12 }, { line: [[0, 0], [10.876, 5.071]], c: "accent", label: "12 km", loff: -12 }, { line: [[10.876, 5.071], [13.954, -3.386]], c: "accent", label: "9 km", loff: -16 }, { line: [[0, 0], [13.954, -3.386]], c: "accent2", dash: true }, { pt: [0, 0], label: "P", pos: "w" }, { pt: [10.876, 5.071], label: "Q", pos: "nw" }, { pt: [13.954, -3.386], label: "R", pos: "se" }, { arc: [10.876, 5.071, 20, 205, 290], label: "85°", loff: 14 }], "North lines at $P$ and at $Q$.")],
            ["(b) $PR^2 = 12^2 + 9^2 - 2 \\times 12 \\times 9\\cos 85°$", "M1", ""],
            ["(b) $PR = 14.35\\ldots = 14.4$ km", "A1", "Keep $14.358\\ldots$ for part (c)"],
            ["(c) $\\dfrac{\\sin QPR}{9} = \\dfrac{\\sin 85°}{14.358\\ldots}$", "M1", "Sine rule, with the unrounded length"],
            ["(c) Angle $QPR = 38.6\\ldots°$", "A1", "Acute: it is opposite the shortest side"],
            ["(c) Bearing $= 65° + 38.6° = 104°$", "A1", "awrt 104. A bearing has three figures"]] },
        { v: "D", t: "A quadrilateral split by its diagonal", m: 5,
          q: "The figure shows a field $ABCD$. $AB = 70$ m, $BC = 100$ m, $CD = 90$ m, angle $ABC = 75°$ and angle $ACD = 40°$. Find the area of the field, giving your answer to 3 significant figures.",
          fig: geo([-1.5, 13], [-1.2, 10.4], [{ poly: [[1.812, 6.761], [0, 0], [10, 0], [9.784, 8.997]], fill: "accent", c: "accent", alpha: 0.12 }, { line: [[1.812, 6.761], [10, 0]], dash: true, c: "muted" }, { pt: [1.812, 6.761], label: "A", pos: "nw" }, { pt: [0, 0], label: "B", pos: "sw" }, { pt: [10, 0], label: "C", pos: "se" }, { pt: [9.784, 8.997], label: "D", pos: "ne" }, { arc: [0, 0, 22, 0, 75], label: "75°", loff: 14 }, { arc: [10, 0, 26, 91.4, 140.5], label: "40°", loff: 14 }, { text: [0.3, 3.7], t: "70 m", pos: "w" }, { text: [5, 0], t: "100 m", pos: "s" }, { text: [10.2, 4.5], t: "90 m", pos: "e" }], "The field, with the diagonal $AC$ dashed."),
          steps: [["$AC^2 = 70^2 + 100^2 - 2 \\times 70 \\times 100\\cos 75°$", "M1", "The diagonal belongs to both triangles"],
            ["$AC = 106.19\\ldots$ m", "A1", ""],
            ["Triangle $ABC$: $\\frac12 \\times 70 \\times 100\\sin 75° = 3380.7\\ldots$", "M1", "$75°$ is between 70 and 100"],
            ["Triangle $ACD$: $\\frac12 \\times 106.19\\ldots \\times 90\\sin 40° = 3071.6\\ldots$", "M1", "$40°$ is between $AC$ and $CD$"],
            ["Area $= 6450$ m$^2$", "A1", "awrt 6450"]] }
      ]
    }, {
      id: "m.mensuration-opt",
      rules: ["Two letters, one condition: use the given area, volume or perimeter to write one letter in terms of the other.",
        "Substitute before you differentiate, and show the substitution. The printed formula is worth marks only if every line is there.",
        "Set the derivative equal to zero, solve, then answer the question asked: the least cost, not only the radius.",
        "Prove it is a minimum with the second derivative at that value, with its sign and a conclusion.",
        "For a sector, $r\\theta$ is the useful block: find it from the area and put it straight into the perimeter."],
      traps: [{ text: "Counting only one of the two straight edges of a sector, or missing the two ends of a prism." },
        { text: "Treating $\\frac{450}{r}$ as $450r$ when differentiating. Write it as $450r^{-1}$ first." }],
      variations: [
        { v: "A", t: "A sector with a fixed perimeter", m: 7,
          q: "A flower bed is in the shape of a sector of a circle with radius $r$ metres and angle $\\theta$ radians. The perimeter of the bed is 40 m.\n\n(a) Show that the area, $A$ m$^2$, of the bed is given by $A = 20r - r^2$. **(3)**\n\n(b) Use calculus to find the maximum area, and show that it is a maximum. **(4)**",
          steps: [["(a) $2r + r\\theta = 40$", "B1", "Two radii and the arc"],
            ["(a) $A = \\frac12 r^2\\theta = \\frac12 r(r\\theta) = \\frac12 r(40 - 2r)$", "M1", "$r\\theta = 40 - 2r$ goes in as a block"],
            ["(a) $A = 20r - r^2$", "A1*", ""],
            ["(b) $\\dfrac{\\mathrm{d}A}{\\mathrm{d}r} = 20 - 2r = 0$", "M1", "Differentiate and set to zero"],
            ["(b) $r = 10$", "A1", "Then $\\theta = 2$"],
            ["(b) $\\dfrac{\\mathrm{d}^2A}{\\mathrm{d}r^2} = -2 < 0$, so this is a maximum", "B1", "Sign and conclusion"],
            ["(b) Maximum area $= 200 - 100 = 100$ m$^2$", "A1", ""]] },
        { v: "B", t: "A prism with a triangular end", m: 9,
          q: "A closed box is a prism whose ends are equilateral triangles of side $x$ cm. The length of the prism is $L$ cm and its volume is $250$ cm$^3$.\n\n(a) Show that the total surface area, $S$ cm$^2$, of the box is given by $S = \\dfrac{\\sqrt3}{2}x^2 + \\dfrac{1000\\sqrt3}{x}$. **(4)**\n\n(b) Use calculus to find the value of $x$ for which $S$ is a minimum, and show that it is a minimum. **(4)**\n\n(c) Find the exact minimum surface area. **(1)**",
          steps: [["(a) End area $= \\frac12 x^2\\sin 60° = \\dfrac{\\sqrt3}{4}x^2$", "B1", "$\\frac12 ab\\sin C$ with two sides of $x$"],
            ["(a) $\\dfrac{\\sqrt3}{4}x^2L = 250 \\Rightarrow L = \\dfrac{1000}{\\sqrt3 x^2}$", "M1", "The condition gives $L$"],
            ["(a) $S = 2 \\times \\dfrac{\\sqrt3}{4}x^2 + 3xL = \\dfrac{\\sqrt3}{2}x^2 + \\dfrac{3000}{\\sqrt3 x}$", "M1", "Two ends and three rectangles, then substitute"],
            ["(a) $S = \\dfrac{\\sqrt3}{2}x^2 + \\dfrac{1000\\sqrt3}{x}$", "A1*", "$\\frac{3000}{\\sqrt3} = 1000\\sqrt3$"],
            ["(b) $\\dfrac{\\mathrm{d}S}{\\mathrm{d}x} = \\sqrt3x - \\dfrac{1000\\sqrt3}{x^2}$", "M1", "One term correct is an attempt"],
            ["(b) $= 0 \\Rightarrow x^3 = 1000$", "M1", "$\\sqrt3$ cancels"],
            ["(b) $x = 10$", "A1", ""],
            ["(b) $\\dfrac{\\mathrm{d}^2S}{\\mathrm{d}x^2} = \\sqrt3 + \\dfrac{2000\\sqrt3}{x^3} > 0$ at $x = 10$, so a minimum", "B1", "$3\\sqrt3$ there"],
            ["(c) $S = 50\\sqrt3 + 100\\sqrt3 = 150\\sqrt3$ cm$^2$", "B1", ""]] },
        { v: "C", t: "Different costs for straight and curved edges", m: 8,
          q: "A patio is a sector of a circle of radius $r$ metres and angle $\\theta$ radians, with area $75$ m$^2$. The straight edges cost £4 per metre and the curved edge costs £3 per metre.\n\n(a) Show that the total cost, £$C$, of the edging is given by $C = 8r + \\dfrac{450}{r}$. **(3)**\n\n(b) Use calculus to find the minimum cost of the edging. **(4)**\n\n(c) Find the angle of the sector when the cost is a minimum. **(1)**",
          steps: [["(a) $\\frac12 r^2\\theta = 75 \\Rightarrow r\\theta = \\dfrac{150}{r}$", "M1", "The arc length in terms of $r$"],
            ["(a) $C = 4 \\times 2r + 3 \\times r\\theta$", "M1", "Two straight edges at £4, one arc at £3"],
            ["(a) $C = 8r + \\dfrac{450}{r}$", "A1*", ""],
            ["(b) $\\dfrac{\\mathrm{d}C}{\\mathrm{d}r} = 8 - \\dfrac{450}{r^2}$", "M1", ""],
            ["(b) $= 0 \\Rightarrow r^2 = 56.25 \\Rightarrow r = 7.5$", "A1", "$r > 0$"],
            ["(b) $\\dfrac{\\mathrm{d}^2C}{\\mathrm{d}r^2} = \\dfrac{900}{r^3} > 0$, so a minimum", "B1", "Not asked for by name, but \"minimum\" needs its reason"],
            ["(b) $C = 60 + 60 = £120$", "A1", "The two parts are equal at the minimum: a quick check"],
            ["(c) $\\theta = \\dfrac{150}{7.5^2} = \\dfrac83$ radians", "B1", "awrt 2.67"]] }
      ]
    }, {
      id: "m.unit-circle", title: "Use the definitions of sine, cosine and tangent for any angle", match: "unit circle|all arguments",
      rules: ["The point at angle $\\theta$ on the unit circle is $(\\cos\\theta, \\sin\\theta)$; $\\tan\\theta = \\frac{y}{x}$. It is true for every angle, however large, and for negative ones.",
        "Turn a new angle into a reflection or a rotation of the point: $\\pi - \\theta$ reflects in the $y$-axis, $-\\theta$ in the $x$-axis, $\\pi + \\theta$ is a half turn.",
        "Give the sign from the quadrant, the size from the first angle.",
        "\"In terms of $k$\" means no angle and no decimal in the answer."],
      traps: [{ text: "Writing $\\cos(\\pi - \\theta) = \\cos\\theta$. The reflection changes the sign of the $x$-coordinate." },
        { text: "Using $\\sin(\\pi + \\theta) = \\sin\\pi + \\sin\\theta$. Sine does not spread over a sum." }],
      variations: [
        { v: "A", t: "Read the ratios off a point", m: 4,
          q: "The point $P\\left(-\\dfrac{8}{17}, \\dfrac{15}{17}\\right)$ lies on the unit circle with centre $O$. The angle between the positive $x$-axis and $OP$, measured anticlockwise, is $\\theta$.\n\nWrite down the exact value of\n\n(a) $\\sin\\theta$ **(1)**\n\n(b) $\\tan\\theta$ **(1)**\n\n(c) $\\cos(-\\theta)$ **(1)**\n\n(d) $\\sin(\\pi + \\theta)$ **(1)**",
          steps: [["(a) $\\sin\\theta = \\dfrac{15}{17}$", "B1", "The $y$-coordinate"],
            ["(b) $\\tan\\theta = \\dfrac{15/17}{-8/17} = -\\dfrac{15}{8}$", "B1", "$\\frac{y}{x}$: the gradient of $OP$"],
            ["(c) $\\cos(-\\theta) = \\cos\\theta = -\\dfrac{8}{17}$", "B1", "Reflecting in the $x$-axis keeps $x$"],
            ["(d) $\\sin(\\pi + \\theta) = -\\sin\\theta = -\\dfrac{15}{17}$", "B1", "A half turn sends $P$ to $\\left(\\frac{8}{17}, -\\frac{15}{17}\\right)$", g([-1.35, 1.35], [-1.25, 1.25], { xt: [], yt: [] }, [{ circle: [0, 0, 1], c: "muted" }, { line: [[0, 0], [-0.4706, 0.8824]], c: "accent" }, { line: [[0, 0], [0.4706, -0.8824]], c: "accent2", dash: true }, { arc: [0, 0, 26, 0, 118.07], label: "θ" }, { pt: [-0.4706, 0.8824], label: "P", pos: "nw" }, { pt: [0.4706, -0.8824], label: "π + θ", pos: "se" }], "The half turn changes both signs.", { aspect: "equal", h: 280 })]] },
        { v: "B", t: "Everything in terms of $k$", m: 4,
          q: "Given that $\\cos 2.1 = k$, where the angle is in radians, write each of the following in terms of $k$.\n\n(a) $\\cos(2\\pi - 2.1)$ **(1)**\n\n(b) $\\cos(\\pi - 2.1)$ **(1)**\n\n(c) $\\sin^2(2.1 + 4\\pi)$ **(1)**\n\n(d) State, with a reason, whether $k$ is positive or negative. **(1)**",
          steps: [["(a) $k$", "B1", "$2\\pi - \\theta$ is the reflection in the $x$-axis"],
            ["(b) $-k$", "B1", "Reflection in the $y$-axis"],
            ["(c) $1 - k^2$", "B1", "Two whole turns change nothing, then $\\sin^2\\theta = 1 - \\cos^2\\theta$"],
            ["(d) Negative: $\\dfrac{\\pi}{2} < 2.1 < \\pi$, so the point is in the second quadrant, where $x < 0$.", "B1", "The reason carries the mark"]] },
        { v: "C", t: "Which angles share a value", m: 4,
          q: "(a) Use the unit circle to explain why $\\sin(\\pi - \\theta) = \\sin\\theta$ for any angle $\\theta$. **(2)**\n\n(b) Given that $\\sin 0.4 = 0.389$ to 3 decimal places, write down two values of $x$ in the interval $0 < x < 4\\pi$, other than $0.4$, for which $\\sin x = \\sin 0.4$, giving each to 3 decimal places. **(2)**",
          steps: [["(a) The points at angles $\\theta$ and $\\pi - \\theta$ are reflections of each other in the $y$-axis.", "M1", "$\\pi - \\theta$ is as far from the negative $x$-axis as $\\theta$ is from the positive one"],
            ["(a) A reflection in the $y$-axis keeps the $y$-coordinate, and the $y$-coordinate is the sine, so $\\sin(\\pi - \\theta) = \\sin\\theta$.", "A1", "Name what is unchanged and what it means"],
            ["(b) $\\pi - 0.4 = 2.742$", "B1", ""],
            ["(b) $2\\pi + 0.4 = 6.683$ or $3\\pi - 0.4 = 9.025$", "B1", "Add a whole turn to either angle"]] }
      ]
    }],
    practice: [
      [1, 3, "A pendulum of length 80 cm swings through an angle of $\\theta$ radians. The tip of the pendulum moves along an arc of length 44 cm. Find the value of $\\theta$ and the area swept out by the pendulum.", ["B1: $\\theta = \\dfrac{44}{80} = 0.55$", "M1: uses $\\frac12 r^2\\theta$ with $r = 80$ and their $\\theta$", "A1: $1760$ cm$^2$"], { arch: "m.sectors" }],
      [1, 4, "In triangle $PQR$, $PQ = 9$ cm, $QR = 14$ cm and angle $PQR$ is acute. The area of the triangle is $45$ cm$^2$. Find the size of angle $PQR$ and the length of $PR$, giving each answer to 3 significant figures.", ["M1: $\\frac12 \\times 9 \\times 14\\sin Q = 45$, so $\\sin Q = \\frac57$", "A1: $Q = 45.6°$ (awrt; accept $0.796$ radians)", "M1: $PR^2 = 9^2 + 14^2 - 2 \\times 9 \\times 14\\cos Q$ with their acute $Q$", "A1: $PR = 10.0$ cm (awrt)"], { arch: "m.sine-cosine-rule" }],
      [1, 3, "Given that $\\sin\\theta = k$, where $\\theta$ is an acute angle in radians, write down expressions in terms of $k$ for $\\sin(-\\theta)$, $\\sin(\\pi - \\theta)$ and $\\sin(3\\pi + \\theta)$.", ["B1: $-k$", "B1: $k$", "B1: $-k$ (one whole turn, then a half turn)"], { arch: "m.unit-circle" }],
      [2, 6, "A triangular field has corners $A$, $B$ and $C$. $AB = 85$ m, $BC = 120$ m and angle $ABC = 68°$.", [], { parts: [[2, "Find the length of $AC$, to 3 significant figures.", ["M1: $AC^2 = 85^2 + 120^2 - 2 \\times 85 \\times 120\\cos 68°$", "A1: $AC = 118$ m (awrt)"]], [2, "Find the size of the smallest angle of the field, to one decimal place.", ["M1: $\\dfrac{\\sin C}{85} = \\dfrac{\\sin 68°}{118.2\\ldots}$ (the smallest angle is opposite the shortest side), or the cosine rule for $C$", "A1: $41.8°$ (awrt)"]], [2, "Grass seed is sold in bags that each cover $500$ m$^2$. Find the number of bags needed to seed the whole field.", ["M1: area $= \\frac12 \\times 85 \\times 120\\sin 68° = 4728.6\\ldots$", "A1: $4728.6 \\div 500 = 9.45\\ldots$, so 10 bags"]]], arch: "m.sine-cosine-rule" }],
      [2, 7, "The figure shows the cross-section of a road tunnel. The cross-section is the major segment of a circle with centre $O$ and radius 3 m. The road $AB$ is a chord of length 4 m.", [], { fig: geo([-4.4, 4.4], [-3.2, 3.6], [{ poly: arcP(0, 0, 3, -48.19, 228.19), fill: "accent", c: "accent", alpha: 0.14 }, { line: [[0, 0], [2, -2.236]], label: "3 m", loff: 14 }, { line: [[0, 0], [-2, -2.236]] }, { pt: [0, 0], label: "O", pos: "n" }, { pt: [-2, -2.236], label: "A", pos: "sw" }, { pt: [2, -2.236], label: "B", pos: "se" }, { text: [0, -2.236], t: "4 m", pos: "s" }], "The tunnel, with the road $AB$ along the bottom."), parts: [[2, "Show that the acute angle $AOB$ is $1.459$ radians, to 4 significant figures.", ["M1: $\\sin\\left(\\frac12 AOB\\right) = \\frac23$, or $\\cos AOB = \\dfrac{3^2 + 3^2 - 4^2}{2 \\times 3 \\times 3} = \\frac19$", "A1*: angle $AOB = 1.4594\\ldots = 1.459$ (a value to at least 5 figures seen before rounding)"]], [3, "Find the area of the cross-section, to 3 significant figures.", ["M1: major sector $\\frac12 \\times 9 \\times (2\\pi - 1.459\\ldots)$", "M1: adds the triangle $\\frac12 \\times 9\\sin 1.459\\ldots$", "A1: $26.2$ m$^2$ (awrt)"]], [2, "The curved wall of the tunnel is to be tiled along a length of 150 m. Find the area to be tiled, to 3 significant figures.", ["M1: arc $= 3(2\\pi - 1.459\\ldots) = 14.47\\ldots$, multiplied by 150", "A1: $2170$ m$^2$ (awrt)"]]], arch: "m.sectors" }],
      [3, 8, "In triangle $ABC$, $AB = x$ cm, $AC = (x + 3)$ cm and angle $BAC = 60°$. The area of the triangle is $10\\sqrt3$ cm$^2$.", [], { parts: [[3, "Show that $x^2 + 3x - 40 = 0$.", ["M1: $\\frac12 x(x + 3)\\sin 60° = 10\\sqrt3$", "M1: replaces $\\sin 60°$ by $\\frac{\\sqrt3}{2}$ and cancels $\\sqrt3$: $x(x + 3) = 40$", "A1*: $x^2 + 3x - 40 = 0$ (cso)"]], [3, "Hence find the length of $BC$.", ["B1: $x = 5$, rejecting $x = -8$ because a length is positive", "M1: $BC^2 = 5^2 + 8^2 - 2 \\times 5 \\times 8\\cos 60°$", "A1: $BC = 7$ cm"]], [2, "Show that the cosine of the smallest angle of the triangle is $\\dfrac{11}{14}$.", ["M1: the smallest angle is opposite the side of 5 cm: $\\cos C = \\dfrac{7^2 + 8^2 - 5^2}{2 \\times 7 \\times 8}$", "A1*: $\\dfrac{88}{112} = \\dfrac{11}{14}$"]]], arch: "m.sine-cosine-rule" }],
      [3, 7, "Two circles, each of radius 8 cm, are drawn so that each passes through the centre of the other. The circles meet at $P$ and $Q$. The region $R$ is inside both circles.", [], { fig: geo([-9, 17], [-8.8, 8.8], [{ poly: arcP(0, 0, 8, -60, 60).concat(arcP(8, 0, 8, 120, 240)), fill: "accent", c: "accent", alpha: 0.2 }, { circle: [0, 0, 8] }, { circle: [8, 0, 8] }, { pt: [0, 0], label: "A", pos: "w" }, { pt: [8, 0], label: "B", pos: "e" }, { pt: [4, 6.928], label: "P", pos: "n" }, { pt: [4, -6.928], label: "Q", pos: "s" }, { text: [4, 0], t: "R", pos: "c", b: true }], "The circles have centres $A$ and $B$."), parts: [[2, "Show that angle $PAQ = \\dfrac{2\\pi}{3}$ radians, where $A$ is the centre of one of the circles.", ["M1: $AP = AB = BP = 8$, so triangle $APB$ is equilateral", "A1*: angle $PAB = \\frac{\\pi}{3}$ and, by symmetry, angle $PAQ = 2 \\times \\frac{\\pi}{3} = \\frac{2\\pi}{3}$"]], [1, "Find the exact perimeter of $R$.", ["B1: $2 \\times 8 \\times \\dfrac{2\\pi}{3} = \\dfrac{32\\pi}{3}$ cm"]], [4, "Find the exact area of $R$, giving your answer in the form $(a\\pi + b\\sqrt3)$ cm$^2$.", ["M1: sector $\\frac12 \\times 8^2 \\times \\frac{2\\pi}{3}$", "M1: takes away the triangle $\\frac12 \\times 8^2\\sin\\frac{2\\pi}{3}$ to get a segment", "M1: doubles the segment", "A1: $\\dfrac{128\\pi}{3} - 32\\sqrt3$"]]], arch: "m.sectors" }],
      [3, 10, "The perimeter of a window is 10 m. The window is a rectangle of width $x$ metres and height $y$ metres, with an equilateral triangle of side $x$ metres on top.", [], { fig: geo([-2.2, 4.6], [-0.5, 4], [{ poly: [[0, 0], [2.343, 0], [2.343, 1.485], [1.1715, 3.514], [0, 1.485]], fill: "accent", c: "accent", alpha: 0.12 }, { line: [[0, 1.485], [2.343, 1.485]], dash: true, c: "muted" }, { text: [1.17, 0], t: "x", pos: "s", i: true }, { text: [2.343, 0.74], t: "y", pos: "e", i: true }, { text: [1.85, 2.6], t: "x", pos: "ne", i: true }], "The dashed line is not part of the perimeter."), parts: [[4, "Show that the area, $A$ m$^2$, of the window is given by $A = 5x - \\left(\\dfrac{6 - \\sqrt3}{4}\\right)x^2$.", ["B1: $3x + 2y = 10$", "B1: triangle $\\frac12 x^2\\sin 60° = \\frac{\\sqrt3}{4}x^2$", "M1: $A = x\\left(\\dfrac{10 - 3x}{2}\\right) + \\dfrac{\\sqrt3}{4}x^2$", "A1*: collects to $A = 5x - \\left(\\dfrac{6 - \\sqrt3}{4}\\right)x^2$ (cso)"]], [4, "Use calculus to find the value of $x$ for which $A$ is a maximum, giving your answer to 3 significant figures, and show that it gives a maximum.", ["M1: $\\dfrac{\\mathrm{d}A}{\\mathrm{d}x} = 5 - \\left(\\dfrac{6 - \\sqrt3}{2}\\right)x$", "M1: sets equal to zero and solves", "A1: $x = \\dfrac{10}{6 - \\sqrt3} = 2.34$ (awrt)", "B1: $\\dfrac{\\mathrm{d}^2A}{\\mathrm{d}x^2} = -\\dfrac{6 - \\sqrt3}{2} < 0$, so a maximum"]], [2, "Find the maximum area of the window, to 3 significant figures.", ["M1: substitutes their $x$ into $A$", "A1: $5.86$ m$^2$ (awrt)"]]], arch: "m.mensuration-opt" }]
    ]
  };

  /* ================= 5.2 Small angle approximations ================= */
  L["5.2"] = {
    archetypes: [{
      id: "m.small-angle",
      rules: ["Learn the three: $\\sin\\theta \\approx \\theta$, $\\tan\\theta \\approx \\theta$, $\\cos\\theta \\approx 1 - \\frac{\\theta^2}{2}$, with $\\theta$ small and in radians.",
        "For a multiple, replace the whole angle: $\\cos 6\\theta \\approx 1 - \\frac{(6\\theta)^2}{2} = 1 - 18\\theta^2$. The bracket stops the usual slip.",
        "Substitute first, expand second, drop powers above the one asked for third. Say that you are ignoring them.",
        "In a fraction, the same power of $\\theta$ usually cancels and leaves a number.",
        "To test an approximation, use radians: $6° = \\frac{\\pi}{30}$."],
      traps: [{ text: "$\\cos 3\\theta \\approx 1 - \\frac{3\\theta^2}{2}$. The 3 is squared as well: $1 - \\frac{9\\theta^2}{2}$." },
        { text: "Losing the minus sign in $1 - \\cos 6\\theta$: write $1 - (1 - 18\\theta^2)$ with its bracket." },
        { text: "Using the approximation $\\cos\\theta \\approx 1$ where the $\\theta^2$ term is needed. In $1 - \\cos\\theta$ that leaves zero." }],
      variations: [
        { v: "A", t: "A fraction that tends to a number", m: 3,
          q: "Given that $\\theta$ is small and measured in radians, use the small angle approximations to find an approximate numerical value of $\\dfrac{1 - \\cos 6\\theta}{\\theta\\tan 4\\theta}$.",
          steps: [["$1 - \\cos 6\\theta \\approx 1 - \\left(1 - \\dfrac{(6\\theta)^2}{2}\\right)$ and $\\tan 4\\theta \\approx 4\\theta$", "M1", "At least one approximation with the right multiple"],
            ["$\\dfrac{18\\theta^2}{\\theta \\times 4\\theta}$", "A1", "Numerator and denominator both correct"],
            ["$= \\dfrac{18}{4} = \\dfrac92$", "A1", "$\\theta^2$ cancels"]] },
        { v: "B", t: "A quadratic approximation, and its error", m: 6,
          q: "(a) Given that $\\theta$ is small and measured in radians, show that $5\\cos 2\\theta - 3\\sin\\theta + \\tan 4\\theta \\approx a + b\\theta + c\\theta^2$, where $a$, $b$ and $c$ are integers to be found. **(3)**\n\n(b) Use your answer to part (a) to estimate the value of the expression when $\\theta = 0.05$, and find the percentage error in the estimate. **(3)**",
          steps: [["(a) $5\\left(1 - \\dfrac{(2\\theta)^2}{2}\\right) - 3\\theta + 4\\theta$", "M1", "All three replaced"],
            ["(a) $5 - 10\\theta^2 - 3\\theta + 4\\theta$", "A1", ""],
            ["(a) $5 + \\theta - 10\\theta^2$", "A1", "$a = 5$, $b = 1$, $c = -10$"],
            ["(b) $5 + 0.05 - 10(0.05)^2 = 5.025$", "B1ft", "From their quadratic"],
            ["(b) Calculator value $5.02779\\ldots$; error $= \\dfrac{5.02779\\ldots - 5.025}{5.02779\\ldots} \\times 100$", "M1", "Radian mode. Divide by the true value"],
            ["(b) $= 0.056\\%$", "A1", "awrt 0.056: very small, as it should be this near zero"]] },
        { v: "C", t: "A product: keep terms up to $\\theta^2$", m: 4,
          q: "Given that $\\theta$ is small and measured in radians, and that terms in $\\theta^3$ and higher powers can be ignored, show that $(2 + \\sin 3\\theta)\\cos 2\\theta \\approx 2 + 3\\theta - 4\\theta^2$.",
          steps: [["$\\sin 3\\theta \\approx 3\\theta$", "B1", ""],
            ["$\\cos 2\\theta \\approx 1 - 2\\theta^2$", "B1", ""],
            ["$(2 + 3\\theta)(1 - 2\\theta^2) = 2 - 4\\theta^2 + 3\\theta - 6\\theta^3$", "M1", "Expand fully, then decide what to drop"],
            ["Ignoring the $\\theta^3$ term: $2 + 3\\theta - 4\\theta^2$", "A1*", "Say why it goes"]] },
        { v: "D", t: "A reciprocal: join up with the binomial expansion", m: 5,
          q: "(a) Given that $\\theta$ is small and measured in radians, show that $\\sec 2\\theta \\approx 1 + 2\\theta^2$. **(3)**\n\n(b) Hence find an approximate numerical value of $\\dfrac{\\sec 2\\theta - 1}{\\theta\\sin 5\\theta}$ when $\\theta$ is small. **(2)**",
          steps: [["(a) $\\sec 2\\theta = \\dfrac{1}{\\cos 2\\theta} \\approx \\dfrac{1}{1 - 2\\theta^2}$", "M1", "Definition, then the approximation"],
            ["(a) $= (1 - 2\\theta^2)^{-1} \\approx 1 + (-1)(-2\\theta^2)$", "M1", "Binomial expansion with $n = -1$"],
            ["(a) $= 1 + 2\\theta^2$", "A1*", "The next term is in $\\theta^4$"],
            ["(b) $\\dfrac{(1 + 2\\theta^2) - 1}{\\theta \\times 5\\theta}$", "M1", "\"Hence\": use part (a)"],
            ["(b) $= \\dfrac25$", "A1", ""]] }
      ]
    }, {
      id: "m.small-angle-root", title: "Use small angles to estimate a root, an angle or a stationary point", match: "root|stationary|estimate",
      rules: ["Replace the trig terms, clear fractions and solve the polynomial that is left, usually a quadratic.",
        "Keep only the root close to zero, and say why the other goes: the approximation is not valid for it.",
        "Give the answer to the accuracy asked, not more. It is an estimate.",
        "At $x = 0$ itself no approximation is needed: $\\sin 0 = 0$ and $\\cos 0 = 1$ are exact."],
      traps: [{ text: "Giving both roots of the quadratic. A root such as $-3.5$ is not a small angle." },
        { text: "Mixing the approximation with the exact function in one equation. Replace every trig term, or none." }],
      variations: [
        { v: "A", t: "The small root of an equation", m: 5,
          q: "The equation $3\\cos x = 2 + 5\\sin x$, where $x$ is in radians, has a root $\\alpha$ that is small and positive.\n\n(a) Use the small angle approximations to show that $3\\alpha^2 + 10\\alpha - 2 \\approx 0$. **(2)**\n\n(b) Hence estimate $\\alpha$ to 2 decimal places, giving a reason for the root you choose. **(3)**",
          steps: [["(a) $3\\left(1 - \\dfrac{\\alpha^2}{2}\\right) \\approx 2 + 5\\alpha$", "M1", "Replace both terms"],
            ["(a) $6 - 3\\alpha^2 \\approx 4 + 10\\alpha \\Rightarrow 3\\alpha^2 + 10\\alpha - 2 \\approx 0$", "A1*", "Multiply by 2, then collect"],
            ["(b) $\\alpha = \\dfrac{-10 \\pm \\sqrt{124}}{6}$", "M1", ""],
            ["(b) $\\alpha = 0.19$", "A1", "$0.189\\ldots$; the true root is $0.190\\ldots$"],
            ["(b) The other root, $-3.52$, is not small (and not positive), so the approximation does not apply to it.", "B1", "A reason, not only a crossing out"]] },
        { v: "B", t: "A stationary point", m: 5,
          q: "A curve has equation $y = f(x)$, where $f'(x) = \\cos 2x - 5x$ and $x$ is in radians. The curve has a stationary point where $x = \\beta$ and $\\beta$ is small.\n\n(a) Use the small angle approximation for $\\cos 2x$ to estimate the value of $\\beta$ to 3 decimal places. **(3)**\n\n(b) Show that this stationary point is a maximum. **(2)**",
          steps: [["(a) $1 - \\dfrac{(2x)^2}{2} - 5x = 0$", "M1", "$f'(x) = 0$ with the approximation in"],
            ["(a) $2x^2 + 5x - 1 = 0 \\Rightarrow x = \\dfrac{-5 \\pm \\sqrt{33}}{4}$", "M1", ""],
            ["(a) $\\beta \\approx 0.186$", "A1", "The other root, $-2.69$, is not small"],
            ["(b) $f''(x) = -2\\sin 2x - 5$", "M1", "Differentiate the exact $f'$"],
            ["(b) At $x = 0.186$, $f''(x) = -5.73 < 0$, so a maximum", "A1", "Value, sign, conclusion"]] },
        { v: "C", t: "A physical model: how high does the bob rise?", m: 5,
          q: "A pendulum has length 2.5 m. When the string makes an angle of $\\theta$ radians with the vertical, the bob is $h$ metres above its lowest point.\n\n(a) Show that $h = 2.5(1 - \\cos\\theta)$. **(1)**\n\n(b) Given that $\\theta$ is small, show that $h \\approx \\dfrac54\\theta^2$. **(2)**\n\n(c) Hence estimate the angle when the bob is 5 cm above its lowest point. **(2)**",
          steps: [["(a) The bob is $2.5\\cos\\theta$ below the point of suspension, so it has risen $h = 2.5 - 2.5\\cos\\theta = 2.5(1 - \\cos\\theta)$", "B1", "Right-angled triangle with the string as hypotenuse"],
            ["(b) $h \\approx 2.5\\left(1 - \\left(1 - \\dfrac{\\theta^2}{2}\\right)\\right)$", "M1", ""],
            ["(b) $= \\dfrac54\\theta^2$", "A1*", ""],
            ["(c) $\\dfrac54\\theta^2 = 0.05$", "M1", "5 cm $= 0.05$ m"],
            ["(c) $\\theta = 0.2$ radians", "A1", "About $11°$. The exact model gives $0.2003$"]],
          trap: "Centimetres and metres in one equation: $\\frac54\\theta^2 = 5$ gives an angle of 2 radians, which is not small." }
      ]
    }],
    practice: [
      [1, 2, "Given that $\\theta$ is small and measured in radians, find an approximate numerical value of $\\dfrac{\\sin 8\\theta}{\\tan 2\\theta}$.", ["M1: $\\sin 8\\theta \\approx 8\\theta$ or $\\tan 2\\theta \\approx 2\\theta$", "A1: $4$"], { arch: "m.small-angle" }],
      [1, 3, "Given that $\\theta$ is small and measured in radians, use the small angle approximations to find an approximate numerical value of $\\dfrac{\\cos 4\\theta - 1}{\\theta\\sin 2\\theta}$.", ["M1: $\\cos 4\\theta \\approx 1 - \\dfrac{(4\\theta)^2}{2}$", "A1: $\\dfrac{-8\\theta^2}{2\\theta^2}$", "A1: $-4$"], { arch: "m.small-angle" }],
      [1, 3, "A student is told that $x$ is a small angle in radians and writes $\\cos 3x \\approx 1 - \\dfrac{3x^2}{2}$. Explain the student's error, and use a correct approximation to estimate the value of $\\cos 0.3$.", ["B1: the whole angle $3x$ must be squared, not only $x$", "M1: $\\cos 3x \\approx 1 - \\dfrac{9x^2}{2}$ with $x = 0.1$ (or $1 - \\dfrac{0.3^2}{2}$)", "A1: $0.955$"], { arch: "m.small-angle" }],
      [2, 4, "Given that $\\theta$ is small and measured in radians, show that $(1 + \\sin 2\\theta)^2 + \\cos 4\\theta \\approx p + q\\theta + r\\theta^2$, where $p$, $q$ and $r$ are integers to be found.", ["B1: $\\sin 2\\theta \\approx 2\\theta$", "B1: $\\cos 4\\theta \\approx 1 - 8\\theta^2$", "M1: expands $(1 + 2\\theta)^2$ and collects terms", "A1: $2 + 4\\theta - 4\\theta^2$"], { arch: "m.small-angle" }],
      [2, 6, "$f(\\theta) = 4\\cos 3\\theta - 7\\sin 2\\theta$, where $\\theta$ is in radians.", [], { parts: [[3, "Show that, when $\\theta$ is small, $f(\\theta) \\approx 4 - 14\\theta - 18\\theta^2$.", ["M1: $\\cos 3\\theta \\approx 1 - \\dfrac{(3\\theta)^2}{2}$ and $\\sin 2\\theta \\approx 2\\theta$", "A1: $4\\left(1 - \\dfrac{9\\theta^2}{2}\\right) - 14\\theta$", "A1*: $4 - 14\\theta - 18\\theta^2$ (cso)"]], [3, "Use the approximation to estimate the value of $4\\cos 6° - 7\\sin 4°$, giving your answer to 3 decimal places.", ["B1: identifies $\\theta = 2°$", "M1: converts, $\\theta = \\dfrac{\\pi}{90} = 0.0349\\ldots$, and substitutes", "A1: $3.489$ (awrt; the calculator value is $3.490$)"]]], arch: "m.small-angle" }],
      [2, 5, "The equation $\\sin x + \\cos x = 1.2$, where $x$ is in radians, has a small positive root $\\alpha$.", [], { parts: [[3, "Use the small angle approximations to estimate $\\alpha$, giving your answer to 3 decimal places.", ["M1: $x + 1 - \\dfrac{x^2}{2} = 1.2$", "M1: $5x^2 - 10x + 2 = 0$ oe, solved by formula or completing the square", "A1: $\\alpha \\approx 1 - \\sqrt{0.6} = 0.225$, not $1.775$, which is not small"]], [2, "The value of $\\alpha$, correct to 4 decimal places, is $0.2278$. Find the percentage error in your estimate.", ["M1: $\\dfrac{0.2278 - 0.225\\ldots}{0.2278} \\times 100$", "A1: $1.1\\%$ (accept $1.0\\%$ to $1.3\\%$, depending on the rounding used)"]]], arch: "m.small-angle-root" }],
      [3, 6, "Given that $\\theta$ is small and measured in radians,", [], { parts: [[4, "show that $\\dfrac{\\cos\\theta}{1 + \\sin\\theta} \\approx 1 - \\theta + \\dfrac12\\theta^2$, ignoring terms in $\\theta^3$ and higher powers.", ["B1: $\\cos\\theta \\approx 1 - \\frac12\\theta^2$ and $\\sin\\theta \\approx \\theta$", "M1: $(1 + \\theta)^{-1} \\approx 1 - \\theta + \\theta^2$", "M1: multiplies $\\left(1 - \\frac12\\theta^2\\right)\\left(1 - \\theta + \\theta^2\\right)$", "A1*: $1 - \\theta + \\theta^2 - \\frac12\\theta^2 = 1 - \\theta + \\frac12\\theta^2$ (cso)"]], [1, "Use this result with $\\theta = 0.1$ to estimate the value of $\\dfrac{\\cos 0.1}{1 + \\sin 0.1}$.", ["B1: $0.905$"]], [1, "Explain why the approximation should not be used with $\\theta = 1.4$.", ["B1: $1.4$ radians is not small, so the approximations for sine and cosine (and the ignored terms) are not accurate"]]], arch: "m.small-angle" }],
      [3, 8, "A road over a hill follows an arc of a circle of radius $r$ metres. The arc subtends an angle of $\\theta$ radians at the centre of the circle. The highest point of the road is $h$ metres above the straight line joining the ends of the arc.", [], { fig: geo([-6.2, 6.2], [-0.8, 9.4], [{ poly: arcP(0, 0, 8, 50, 130), close: false, c: "accent" }, { line: [[-5.142, 6.128], [5.142, 6.128]], dash: true, c: "muted" }, { line: [[0, 0], [5.142, 6.128]], label: "r", loff: 12 }, { line: [[0, 0], [-5.142, 6.128]], label: "r", loff: -12 }, { line: [[0, 6.128], [0, 8]], arrow: "both", c: "accent2", label: "h", loff: 12 }, { arc: [0, 0, 26, 50, 130], label: "θ", loff: 12 }, { pt: [0, 0], label: "O", pos: "s" }], "Not to scale: on the real road $\\theta$ is small."), parts: [[2, "Show that $h = r\\left(1 - \\cos\\dfrac{\\theta}{2}\\right)$.", ["M1: the straight line is $r\\cos\\frac{\\theta}{2}$ from the centre", "A1*: $h = r - r\\cos\\frac{\\theta}{2} = r\\left(1 - \\cos\\frac{\\theta}{2}\\right)$"]], [2, "Given that $\\theta$ is small, show that $h \\approx \\dfrac{r\\theta^2}{8}$.", ["M1: $\\cos\\frac{\\theta}{2} \\approx 1 - \\dfrac{\\left(\\frac{\\theta}{2}\\right)^2}{2}$", "A1*: $h \\approx r \\times \\dfrac{\\theta^2}{8}$"]], [4, "For one hill, $r = 400$ and the highest point of the road is 2 m above the straight line. Use the approximation to estimate the length of the road over the hill, and state one assumption that the model makes about the road.", ["M1: $\\dfrac{400\\theta^2}{8} = 2$", "A1: $\\theta = 0.2$", "A1ft: length $= r\\theta = 400 \\times 0.2 = 80$ m", "B1: e.g. the road is exactly an arc of a circle; the road has no width or bumps"]]], arch: "m.small-angle-root" }]
    ]
  };

  /* ================= 5.3 Trigonometric graphs and exact values ================= */
  L["5.3"] = {
    archetypes: [{
      id: "m.trig-graphs",
      rules: ["Read $y = a\\sin(bx + c) + d$ in four numbers: amplitude $a$, period $\\frac{360°}{b}$ or $\\frac{2\\pi}{b}$, shift $\\frac{c}{b}$ to the left, middle line $y = d$.",
        "$\\tan$ has period $180°$ or $\\pi$ and no amplitude. Draw its asymptotes first, dashed, then one rising branch between each pair.",
        "On a sketch, mark every intercept, maximum and minimum in the interval as coordinates, in the unit of the question.",
        "To count solutions of $\\sin bx = k$: count the periods, two solutions in each when $0 < |k| < 1$, then check any part period from the graph.",
        "The number of solutions of $f(x) = g(x)$ is the number of times the graphs meet. Say so."],
      traps: [{ text: "Moving $y = \\cos(x + 30°)$ to the right. A plus inside the bracket moves the graph left." },
        { text: "Giving the period of $\\tan 2x$ as $180°$. Half of $180°$ is $90°$." },
        { text: "Counting two solutions a period when the line just touches the maximum or minimum. There is only one." }],
      variations: [
        { v: "A", t: "Sketch a shifted, stretched cosine", m: 5,
          q: "Sketch the graph of $y = 2\\cos(x + 30°)$ for $0 \\le x \\le 360°$. On your sketch, show the coordinates of the points where the graph crosses the coordinate axes and of any maximum or minimum point.",
          steps: [["The curve $y = \\cos x$ moves $30°$ to the left and is stretched by scale factor 2 parallel to the $y$-axis.", "M1", "A cosine shape, with its first zero before $90°$"],
            ["$x = 0$: $y = 2\\cos 30° = \\sqrt3$, so $(0, \\sqrt3)$", "B1", "An exact value, not $1.73$"],
            ["Zeros at $x + 30° = 90°, 270°$: $(60°, 0)$ and $(240°, 0)$", "B1", "Both"],
            ["Minimum $(150°, -2)$", "B1", "$x + 30° = 180°$"],
            ["Maximum $(330°, 2)$", "B1", "$x + 30° = 360°$", g([-15, 380], [-2.6, 2.7], { xt: [90, 180, 270, 360], yt: [-2, 2] }, [{ fn: "2*cos((x+30)*pi/180)", from: 0, to: 360 }, { pt: [0, 1.732], label: "(0, √3)", pos: "e" }, { pt: [60, 0], label: "(60°, 0)", pos: "ne" }, { pt: [150, -2], label: "(150°, −2)", pos: "s" }, { pt: [240, 0], label: "(240°, 0)", pos: "nw" }, { pt: [330, 2], label: "(330°, 2)", pos: "n" }], "The curve stops at $x = 360°$, where $y = \\sqrt3$ again.")]] },
        { v: "B", t: "Find the constants from a graph", m: 4,
          q: "The figure shows part of the curve with equation $y = a + b\\sin kx$, where $a$, $b$ and $k$ are positive constants and $x$ is in radians. The curve has a maximum at $\\left(\\dfrac{\\pi}{3}, 7\\right)$ and the next minimum is at $(\\pi, -1)$. Find the values of $a$, $b$ and $k$.",
          fig: g([-0.3, 4.9], [-2.2, 8.2], { xt: [], yt: [] }, [{ fn: "3+4*sin(1.5*x)", from: 0, to: 4.7 }, { pt: [1.0472, 7], label: "(π/3, 7)", pos: "n" }, { pt: [3.1416, -1], label: "(π, −1)", pos: "s" }], "Part of the curve $y = a + b\\sin kx$."),
          steps: [["$a = \\dfrac{7 + (-1)}{2} = 3$", "B1", "The middle line, halfway between the greatest and least values"],
            ["$b = 7 - 3 = 4$", "B1", "Half the distance from top to bottom"],
            ["Half a period is $\\pi - \\dfrac{\\pi}{3} = \\dfrac{2\\pi}{3}$, so $\\dfrac{2\\pi}{k} = \\dfrac{4\\pi}{3}$", "M1", "Maximum to next minimum is half a period. Or use $\\frac{k\\pi}{3} = \\frac{\\pi}{2}$"],
            ["$k = \\dfrac32$", "A1", ""]] },
        { v: "C", t: "Sketch $\\tan 2x$, then count intersections", m: 5,
          q: "(a) Sketch the graph of $y = \\tan 2x$ for $0 \\le x \\le 180°$, showing the equations of any asymptotes and the coordinates of the points where the graph meets the $x$-axis. **(3)**\n\n(b) By adding a suitable straight line to your sketch, find the number of solutions of the equation $\\tan 2x = 2 - \\dfrac{x}{45}$ in the interval $0 \\le x \\le 180°$, where $x$ is measured in degrees. **(2)**",
          steps: [["(a) Period $90°$, with rising branches between asymptotes", "M1", "Half a branch, a whole one and half a branch: draw the asymptotes first"],
            ["(a) Asymptotes $x = 45°$ and $x = 135°$", "A1", "$2x = 90°, 270°$"],
            ["(a) $(0, 0)$, $(90°, 0)$ and $(180°, 0)$", "A1", "$2x = 0°, 180°, 360°$"],
            ["(b) The line $y = 2 - \\dfrac{x}{45}$ passes through $(0, 2)$, $(90°, 0)$ and $(180°, -2)$", "M1", "Two points fix it"],
            ["(b) It meets each of the three branches once, so there are 3 solutions.", "A1", "The reason is the number of intersections", g([-8, 190], [-5, 5], { xt: [45, 90, 135, 180], yt: [2] }, [{ fn: "tan(2*x*pi/180)", from: 0, to: 44.5 }, { fn: "tan(2*x*pi/180)", from: 45.5, to: 134.5 }, { fn: "tan(2*x*pi/180)", from: 135.5, to: 180 }, { vline: 45, c: "accent3" }, { vline: 135, c: "accent3" }, { fn: "2-x/45", from: 0, to: 180, c: "accent2", label: "y = 2 − x/45", at: 60, pos: "ne" }], "One crossing on each branch.")]] },
        { v: "D", t: "How many solutions in many periods", m: 5,
          q: "Find the number of solutions in the interval $0 \\le x \\le 3\\pi$ of\n\n(a) $\\cos 4x = 0.3$ **(2)**\n\n(b) $\\cos 4x = 1$ **(1)**\n\n(c) $\\cos^2 4x = 0.09$, justifying your answer. **(2)**",
          steps: [["(a) The period is $\\dfrac{2\\pi}{4} = \\dfrac{\\pi}{2}$, so there are $3\\pi \\div \\dfrac{\\pi}{2} = 6$ periods", "M1", ""],
            ["(a) Two solutions in each: 12", "A1", ""],
            ["(b) $4x = 0, 2\\pi, \\ldots, 12\\pi$: 7 solutions", "B1", "One a period, and both ends of the interval count"],
            ["(c) $\\cos 4x = 0.3$ or $\\cos 4x = -0.3$", "M1", "Two square roots"],
            ["(c) Each has 12 solutions and none is shared, so 24", "A1", "$\\cos 4x$ cannot equal two values at once"]] }
      ]
    }, {
      id: "m.exact-trig", title: "Use exact values and the symmetries of the graphs", match: "exact value",
      rules: ["Learn the row $0, \\frac12, \\frac{\\sqrt2}{2}, \\frac{\\sqrt3}{2}, 1$: sine reads it forwards at $0, \\frac{\\pi}{6}, \\frac{\\pi}{4}, \\frac{\\pi}{3}, \\frac{\\pi}{2}$, cosine backwards; tangent is sine over cosine.",
        "For a larger angle, find the acute angle it makes with the $x$-axis, use the table, then fix the sign from the quadrant.",
        "Show the exact value of each term before combining them. A calculator answer alone does not score on a \"show that\".",
        "Leave surds in the answer, with a rational denominator if it is easy."],
      traps: [{ text: "Swapping $\\sin\\frac{\\pi}{3}$ and $\\sin\\frac{\\pi}{6}$. The sine of the larger acute angle is the larger value." },
        { text: "Right size, wrong sign: $\\cos\\frac{5\\pi}{6} = -\\frac{\\sqrt3}{2}$, because the angle is in the second quadrant." }],
      variations: [
        { v: "A", t: "Combine exact values", m: 4,
          q: "Without using a calculator, show that $\\sin^2\\dfrac{3\\pi}{4} + \\tan\\dfrac{7\\pi}{6}\\cos\\dfrac{11\\pi}{6} = 1$.",
          steps: [["$\\sin\\dfrac{3\\pi}{4} = \\dfrac{\\sqrt2}{2}$, so $\\sin^2\\dfrac{3\\pi}{4} = \\dfrac12$", "B1", "Second quadrant: sine is positive"],
            ["$\\tan\\dfrac{7\\pi}{6} = \\dfrac{1}{\\sqrt3}$", "B1", "$\\tan$ repeats every $\\pi$, so this is $\\tan\\frac{\\pi}{6}$"],
            ["$\\cos\\dfrac{11\\pi}{6} = \\dfrac{\\sqrt3}{2}$", "B1", "Fourth quadrant: cosine is positive"],
            ["$\\dfrac12 + \\dfrac{1}{\\sqrt3} \\times \\dfrac{\\sqrt3}{2} = \\dfrac12 + \\dfrac12 = 1$", "B1", "The product shown, not only the total"]] },
        { v: "B", t: "Exact values inside a triangle", m: 5,
          q: "In triangle $LMN$, $LM = 2\\sqrt3$ cm, $MN = 4$ cm and angle $LMN = \\dfrac{5\\pi}{6}$ radians. Find, without using a calculator,\n\n(a) the exact area of the triangle, **(2)**\n\n(b) the exact length of $LN$, giving your answer as a simplified surd. **(3)**",
          steps: [["(a) $\\frac12 \\times 2\\sqrt3 \\times 4 \\times \\sin\\dfrac{5\\pi}{6}$", "M1", ""],
            ["(a) $= 2\\sqrt3$ cm$^2$", "A1", "$\\sin\\frac{5\\pi}{6} = \\frac12$"],
            ["(b) $LN^2 = 12 + 16 - 2 \\times 2\\sqrt3 \\times 4 \\times \\cos\\dfrac{5\\pi}{6}$", "M1", ""],
            ["(b) $= 28 + 16\\sqrt3 \\times \\dfrac{\\sqrt3}{2} = 52$", "A1", "$\\cos\\frac{5\\pi}{6} = -\\frac{\\sqrt3}{2}$: the angle is obtuse, so the last term adds"],
            ["(b) $LN = 2\\sqrt{13}$ cm", "A1", ""]] },
        { v: "C", t: "Find the constants, then an exact value", m: 5,
          q: "The curve with equation $y = a\\cos x + b$, where $a$ and $b$ are constants and $x$ is in radians, passes through the points $\\left(\\dfrac{\\pi}{3}, 5\\right)$ and $(\\pi, -1)$.\n\n(a) Find the value of $a$ and the value of $b$. **(3)**\n\n(b) Find the exact value of $y$ when $x = \\dfrac{5\\pi}{6}$. **(2)**",
          steps: [["(a) $\\frac12a + b = 5$ and $-a + b = -1$", "M1", "$\\cos\\frac{\\pi}{3} = \\frac12$, $\\cos\\pi = -1$"],
            ["(a) Subtract: $\\frac32a = 6 \\Rightarrow a = 4$", "A1", ""],
            ["(a) $b = 3$", "A1", ""],
            ["(b) $y = 4 \\times \\left(-\\dfrac{\\sqrt3}{2}\\right) + 3$", "M1", ""],
            ["(b) $y = 3 - 2\\sqrt3$", "A1", ""]] }
      ]
    }],
    practice: [
      [1, 3, "The curve $C$ has equation $y = 5\\cos 3x$, where $x$ is in radians. State the period of $C$, and find the coordinates of the first minimum point of $C$ with $x > 0$.", ["B1: period $\\dfrac{2\\pi}{3}$", "M1: $3x = \\pi$", "A1: $\\left(\\dfrac{\\pi}{3}, -5\\right)$"], { arch: "m.trig-graphs" }],
      [1, 3, "Without using a calculator, show that $\\tan\\left(-\\dfrac{\\pi}{6}\\right)\\sin\\dfrac{2\\pi}{3} + \\cos\\dfrac{5\\pi}{3} = 0$.", ["B1: $\\tan\\left(-\\frac{\\pi}{6}\\right) = -\\frac{1}{\\sqrt3}$", "B1: $\\sin\\frac{2\\pi}{3} = \\frac{\\sqrt3}{2}$ and $\\cos\\frac{5\\pi}{3} = \\frac12$", "B1: $-\\frac12 + \\frac12 = 0$, with the product shown"], { arch: "m.exact-trig" }],
      [2, 4, "Sketch the graph of $y = \\sin(x - 45°)$ for $0 \\le x \\le 360°$, showing the coordinates of the points where the graph meets the coordinate axes.", ["M1: a sine curve moved $45°$ to the right, with one maximum and one minimum in the interval", "B1: $\\left(0, -\\dfrac{\\sqrt2}{2}\\right)$ oe", "B1: $(45°, 0)$", "B1: $(225°, 0)$"], { arch: "m.trig-graphs", msFig: g([-15, 380], [-1.4, 1.4], { xt: [90, 180, 270, 360], yt: [-1, 1] }, [{ fn: "sin((x-45)*pi/180)", from: 0, to: 360 }, { pt: [0, -0.7071], label: "(0, −√2/2)", pos: "e" }, { pt: [45, 0], label: "(45°, 0)", pos: "nw" }, { pt: [225, 0], label: "(225°, 0)", pos: "ne" }], "The maximum is at $135°$ and the minimum at $315°$.") }],
      [2, 4, "The figure shows part of the curve with equation $y = p + q\\cos kx°$, where $p$, $q$ and $k$ are constants and $k > 0$. The curve has a minimum at $(0, -3)$ and the next maximum is at $(72, 7)$. Find the values of $p$, $q$ and $k$.", ["B1: $p = 2$", "B1: $q = -5$ (the curve starts at a minimum, so $q$ is negative)", "M1: the period is $144$, so $\\dfrac{360}{k} = 144$", "A1: $k = 2.5$"], { arch: "m.trig-graphs", fig: g([-15, 190], [-4.4, 8.4], { xt: [], yt: [] }, [{ fn: "2-5*cos(2.5*x*pi/180)", from: 0, to: 185 }, { pt: [0, -3], label: "(0, −3)", pos: "s" }, { pt: [72, 7], label: "(72, 7)", pos: "n" }], "Part of the curve $y = p + q\\cos kx°$.") }],
      [2, 6, "The angle $x$ is measured in radians.", [], { parts: [[3, "Describe fully the two transformations that map the graph of $y = \\tan x$ onto the graph of $y = \\tan\\left(\\dfrac{x}{2}\\right) + 3$.", ["B1: a stretch parallel to the $x$-axis", "B1: scale factor 2", "B1: a translation by $\\begin{pmatrix} 0 \\\\ 3 \\end{pmatrix}$ (either order)"]], [3, "State the period of $y = \\tan\\left(\\dfrac{x}{2}\\right) + 3$ and the equations of its asymptotes in the interval $-2\\pi < x < 4\\pi$.", ["B1: period $2\\pi$", "M1: $\\dfrac{x}{2} = \\dfrac{\\pi}{2} + n\\pi$", "A1: $x = -\\pi$, $x = \\pi$ and $x = 3\\pi$"]]], arch: "m.trig-graphs" }],
      [3, 5, "The curve $y = \\sin\\pi x$ and the line $y = \\dfrac{x}{5}$ are drawn for all real values of $x$, where $x$ is in radians.", [], { parts: [[1, "Explain why the equation $\\sin\\pi x = \\dfrac{x}{5}$ has no solutions with $x > 5$.", ["B1: for $x > 5$, $\\frac{x}{5} > 1$, but $\\sin\\pi x \\le 1$"]], [4, "Find the number of real solutions of the equation $\\sin\\pi x = \\dfrac{x}{5}$, making your reasoning clear.", ["M1: sketches both graphs, or works through the arches of $y = \\sin\\pi x$ above the axis: $0 < x < 1$, $2 < x < 3$, $4 < x < 5$", "A1: one, two and two crossings, so 5 positive solutions (at $x = 4.5$ the curve is at 1 and the line at $0.9$)", "M1: uses the symmetry of both graphs about $O$ to get 5 negative solutions, and includes $x = 0$", "A1: 11"], { msFig: g([-6, 6], [-1.4, 1.4], { xt: [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], yt: [-1, 1] }, [{ fn: "sin(pi*x)", from: -6, to: 6, n: 600 }, { fn: "x/5", from: -6, to: 6, c: "accent2" }], "Five crossings on each side of the origin, and one at it.") }]], arch: "m.trig-graphs" }],
      [3, 8, "$f(x) = \\dfrac{10}{3 - 2\\cos x}$, where $x$ is in radians.", [], { parts: [[3, "Find the greatest value and the least value of $f(x)$, and state the smallest positive value of $x$ at which the least value occurs.", ["M1: uses $-1 \\le \\cos x \\le 1$ in the denominator", "A1: greatest $10$ (when $\\cos x = 1$) and least $2$ (when $\\cos x = -1$)", "B1: $x = \\pi$"]], [3, "Find the exact solutions of $f(x) = 5$ in the interval $0 \\le x \\le 2\\pi$.", ["M1: $3 - 2\\cos x = 2 \\Rightarrow \\cos x = \\frac12$", "A1: $x = \\dfrac{\\pi}{3}$", "A1: $x = \\dfrac{5\\pi}{3}$"]], [2, "Hence find the number of solutions of $f(x) = 5$ and the number of solutions of $f(x) = 10$ in the interval $0 \\le x \\le 20\\pi$.", ["B1: $f(x) = 5$: 10 periods with 2 in each, so 20", "B1: $f(x) = 10$: $x = 0, 2\\pi, \\ldots, 20\\pi$, so 11"]]], arch: "m.trig-graphs" }]
    ]
  };

  /* ================= 5.4 Reciprocal and inverse trigonometric functions ================= */
  L["5.4"] = {
    archetypes: [{
      id: "m.reciprocal-trig", title: "Work with sec, cosec and cot: values, graphs and equations", match: "sec|cosec|cot",
      rules: ["Third letter: se**c** is $\\frac{1}{\\cos}$, co**s**ec is $\\frac{1}{\\sin}$, co**t** is $\\frac{1}{\\tan}$ or $\\frac{\\cos}{\\sin}$. Turn the function over before anything else.",
        "Sketch $\\sin$ or $\\cos$ lightly first: the reciprocal has an asymptote wherever it is zero and touches it at every $1$ and $-1$.",
        "$\\sec$ and $\\operatorname{cosec}$ never take a value strictly between $-1$ and $1$; $\\cot$ takes every value.",
        "After turning over, solve as usual: principal value, second angle, period, interval."],
      traps: [{ text: "Taking $\\sec\\theta$ as $\\frac{1}{\\sin\\theta}$. Look at the third letter." },
        { text: "Typing $\\sin^{-1}$ for $\\operatorname{cosec}$ on the calculator. $\\sin^{-1}$ is the inverse function; $\\operatorname{cosec}\\theta$ is $1 \\div \\sin\\theta$." },
        { text: "Drawing the branches of $y = \\sec x$ through the $x$-axis. It has no $x$-intercepts at all." }],
      variations: [
        { v: "A", t: "Exact values", m: 3,
          q: "Find the exact value of\n\n(a) $\\sec\\dfrac{5\\pi}{4}$ **(1)**\n\n(b) $\\operatorname{cosec}\\left(-\\dfrac{\\pi}{3}\\right)$ **(1)**\n\n(c) $\\cot\\dfrac{2\\pi}{3}$ **(1)**",
          steps: [["(a) $\\cos\\dfrac{5\\pi}{4} = -\\dfrac{1}{\\sqrt2}$, so $\\sec\\dfrac{5\\pi}{4} = -\\sqrt2$", "B1", "Third quadrant: cosine is negative"],
            ["(b) $\\sin\\left(-\\dfrac{\\pi}{3}\\right) = -\\dfrac{\\sqrt3}{2}$, so the value is $-\\dfrac{2}{\\sqrt3} = -\\dfrac{2\\sqrt3}{3}$", "B1", "Either form"],
            ["(c) $\\tan\\dfrac{2\\pi}{3} = -\\sqrt3$, so $\\cot\\dfrac{2\\pi}{3} = -\\dfrac{1}{\\sqrt3} = -\\dfrac{\\sqrt3}{3}$", "B1", ""]] },
        { v: "B", t: "Sketch a cosec graph and use its range", m: 5,
          q: "(a) Sketch the graph of $y = 3\\operatorname{cosec} x$ for $0 < x < 2\\pi$, $x \\ne \\pi$. Show the coordinates of any turning points and the equation of the asymptote between the two branches. **(4)**\n\n(b) State the set of values of the constant $k$ for which the equation $3\\operatorname{cosec} x = k$ has no solutions. **(1)**",
          steps: [["(a) A $\\cup$-shaped branch above the axis for $0 < x < \\pi$", "B1", "$\\sin x > 0$ there"],
            ["(a) A $\\cap$-shaped branch below the axis for $\\pi < x < 2\\pi$", "B1", "$\\sin x < 0$ there"],
            ["(a) Turning points $\\left(\\dfrac{\\pi}{2}, 3\\right)$ and $\\left(\\dfrac{3\\pi}{2}, -3\\right)$", "B1", "Where $\\sin x$ is $1$ and $-1$"],
            ["(a) Asymptote $x = \\pi$", "B1", "An equation, where $\\sin x = 0$", g([-0.3, 6.6], [-10, 10], { pi: true, yt: [-3, 3] }, [{ fn: "3/sin(x)", from: 0.31, to: 2.83 }, { fn: "3/sin(x)", from: 3.45, to: 5.97 }, { vline: 3.1416, c: "accent3" }, { vline: 6.2832, c: "accent3" }, { pt: [1.5708, 3], label: "(π/2, 3)", pos: "s" }, { pt: [4.7124, -3], label: "(3π/2, −3)", pos: "n" }], "The $y$-axis and $x = 2\\pi$ are asymptotes as well.")],
            ["(b) $-3 < k < 3$", "B1", "The gap between the branches"]] },
        { v: "C", t: "Solve a sec equation in radians", m: 4,
          q: "Solve, for $0 \\le x \\le \\pi$, the equation $3\\sec 2x + 4 = 0$, giving your answers to 3 significant figures.",
          steps: [["$\\sec 2x = -\\dfrac43 \\Rightarrow \\cos 2x = -\\dfrac34$", "M1", "Turn it over"],
            ["$2x = 2.418\\ldots$", "A1", "Radian mode; $0 \\le 2x \\le 2\\pi$"],
            ["or $2x = 2\\pi - 2.418\\ldots = 3.864\\ldots$", "M1", "The second angle for cosine"],
            ["$x = 1.21$ and $x = 1.93$", "A1", "awrt, and no others in the interval"]] },
        { v: "D", t: "Two reciprocal functions in one equation", m: 4,
          q: "Solve, for $0 < x < 360°$, the equation $5\\cot x = 2\\operatorname{cosec} x$, giving your answers to one decimal place.",
          steps: [["$\\dfrac{5\\cos x}{\\sin x} = \\dfrac{2}{\\sin x}$", "M1", "Both in terms of $\\sin x$ and $\\cos x$"],
            ["$\\cos x = \\dfrac25$", "A1", "Multiply by $\\sin x$. It is not zero, because $\\cot x$ and $\\operatorname{cosec} x$ are defined"],
            ["$x = 66.4°$", "A1", ""],
            ["$x = 360° - 66.4° = 293.6°$", "A1", "awrt"]] }
      ]
    }, {
      id: "m.inverse-trig", title: "Inverse trig functions: values, domains, ranges and graphs", match: "arcsin|arccos|arctan|inverse trig",
      rules: ["Learn the ranges: $\\arcsin$ in $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$, $\\arccos$ in $[0, \\pi]$, $\\arctan$ in $\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$. An answer outside is wrong.",
        "To undo $\\arcsin x = \\theta$, write $x = \\sin\\theta$. Naming the angle $\\theta$ is usually the first mark.",
        "For $\\sin(\\arccos x)$ and the like, use $\\sin^2\\theta + \\cos^2\\theta = 1$ or a right-angled triangle, and choose the sign from the range.",
        "The graph of an inverse function is the reflection in $y = x$, so domain and range swap."],
      traps: [{ text: "$\\arcsin\\left(-\\frac12\\right) = \\frac{7\\pi}{6}$. The sine is right, but the angle is outside the range: it is $-\\frac{\\pi}{6}$." },
        { text: "Treating $\\arctan x$ as $\\frac{\\arcsin x}{\\arccos x}$. There is no such rule." }],
      variations: [
        { v: "A", t: "Principal values", m: 4,
          q: "Find the exact value, in radians, of $\\arcsin\\left(-\\dfrac{\\sqrt2}{2}\\right) + \\arccos\\left(-\\dfrac{\\sqrt3}{2}\\right) + \\arctan(-1)$.",
          steps: [["$\\arcsin\\left(-\\dfrac{\\sqrt2}{2}\\right) = -\\dfrac{\\pi}{4}$", "B1", "Between $-\\frac{\\pi}{2}$ and $\\frac{\\pi}{2}$"],
            ["$\\arccos\\left(-\\dfrac{\\sqrt3}{2}\\right) = \\dfrac{5\\pi}{6}$", "B1", "Between $0$ and $\\pi$: never negative"],
            ["$\\arctan(-1) = -\\dfrac{\\pi}{4}$", "B1", ""],
            ["Total $= \\dfrac{5\\pi}{6} - \\dfrac{\\pi}{2} = \\dfrac{\\pi}{3}$", "B1", ""]] },
        { v: "B", t: "A transformed arcsin: domain, range, sketch, inverse", m: 8,
          q: "The function f is defined by $f(x) = \\dfrac{\\pi}{2} + 2\\arcsin\\left(\\dfrac{x}{3}\\right)$, with the largest possible domain.\n\n(a) State the domain of f and find its range. **(3)**\n\n(b) Sketch the graph of $y = f(x)$, showing the coordinates of its end points. **(2)**\n\n(c) Find $f^{-1}(x)$, stating its domain. **(3)**",
          steps: [["(a) $-1 \\le \\dfrac{x}{3} \\le 1$, so the domain is $-3 \\le x \\le 3$", "B1", "arcsin accepts only $-1$ to $1$"],
            ["(a) $\\dfrac{\\pi}{2} + 2\\left(\\pm\\dfrac{\\pi}{2}\\right)$", "M1", "Put the two ends of the arcsin range in"],
            ["(a) Range $-\\dfrac{\\pi}{2} \\le f(x) \\le \\dfrac{3\\pi}{2}$", "A1", ""],
            ["(b) An increasing arcsin shape, steepest at its ends, crossing the $y$-axis at $\\dfrac{\\pi}{2}$", "B1", ""],
            ["(b) End points $\\left(-3, -\\dfrac{\\pi}{2}\\right)$ and $\\left(3, \\dfrac{3\\pi}{2}\\right)$", "B1", "The graph stops there", g([-4, 4.6], [-2.4, 5.4], { xt: [], yt: [{ v: 1.5708, label: "π/2" }] }, [{ fn: "pi/2+2*asin(x/3)", from: -3, to: 3 }, { pt: [-3, -1.5708], label: "(−3, −π/2)", pos: "s" }, { pt: [3, 4.7124], label: "(3, 3π/2)", pos: "w" }], "The graph of $y = f(x)$.")],
            ["(c) $y = \\dfrac{\\pi}{2} + 2\\arcsin\\left(\\dfrac{x}{3}\\right) \\Rightarrow \\dfrac{x}{3} = \\sin\\left(\\dfrac{y}{2} - \\dfrac{\\pi}{4}\\right)$", "M1", "Undo in reverse order"],
            ["(c) $f^{-1}(x) = 3\\sin\\left(\\dfrac{x}{2} - \\dfrac{\\pi}{4}\\right)$", "A1", "In terms of $x$"],
            ["(c) Domain $-\\dfrac{\\pi}{2} \\le x \\le \\dfrac{3\\pi}{2}$", "B1ft", "The range of f"]] },
        { v: "C", t: "A trig function of an inverse trig function", m: 4,
          q: "(a) Show that $\\sin(\\arccos x) = \\sqrt{1 - x^2}$ for $-1 \\le x \\le 1$, explaining why the positive square root is taken. **(3)**\n\n(b) Hence write down the exact value of $\\sin\\left(\\arccos\\left(-\\dfrac23\\right)\\right)$. **(1)**",
          steps: [["(a) Let $\\theta = \\arccos x$, so $\\cos\\theta = x$ and $\\sin^2\\theta = 1 - x^2$", "M1", "Name the angle, then use the identity"],
            ["(a) $0 \\le \\theta \\le \\pi$, and on this interval $\\sin\\theta \\ge 0$, so the positive root is taken.", "B1", "The range of arccos decides the sign"],
            ["(a) $\\sin(\\arccos x) = \\sqrt{1 - x^2}$", "A1*", ""],
            ["(b) $\\sqrt{1 - \\dfrac49} = \\dfrac{\\sqrt5}{3}$", "B1", "Positive, although $x$ is negative"]] },
        { v: "D", t: "Solve, then prove a relation", m: 5,
          q: "(a) Solve the equation $3\\arctan(2x - 1) + \\pi = 0$, giving your answer in exact form. **(2)**\n\n(b) Prove that $\\arcsin x + \\arccos x = \\dfrac{\\pi}{2}$ for $-1 \\le x \\le 1$. **(3)**",
          steps: [["(a) $\\arctan(2x - 1) = -\\dfrac{\\pi}{3} \\Rightarrow 2x - 1 = -\\sqrt3$", "M1", "Take $\\tan$ of both sides"],
            ["(a) $x = \\dfrac{1 - \\sqrt3}{2}$", "A1", ""],
            ["(b) Let $\\theta = \\arcsin x$. Then $x = \\sin\\theta = \\cos\\left(\\dfrac{\\pi}{2} - \\theta\\right)$", "M1", "$\\sin\\theta = \\cos\\left(\\frac{\\pi}{2} - \\theta\\right)$ for every angle"],
            ["(b) $-\\dfrac{\\pi}{2} \\le \\theta \\le \\dfrac{\\pi}{2}$, so $0 \\le \\dfrac{\\pi}{2} - \\theta \\le \\pi$, which is the range of arccos", "B1", "Without this, $\\arccos x$ might be a different angle with the same cosine"],
            ["(b) So $\\arccos x = \\dfrac{\\pi}{2} - \\theta$ and $\\arcsin x + \\arccos x = \\dfrac{\\pi}{2}$", "A1*", ""]] }
      ]
    }],
    practice: [
      [1, 3, "Find the exact value of $\\cot\\dfrac{5\\pi}{6} \\times \\sec\\dfrac{7\\pi}{4} \\times \\operatorname{cosec}\\dfrac{3\\pi}{2}$, giving your answer as a single surd.", ["B1: one correct value from $-\\sqrt3$, $\\sqrt2$ and $-1$", "B1: all three correct", "B1: $\\sqrt6$"], { arch: "m.reciprocal-trig" }],
      [1, 3, "Solve, for $0 < \\theta < 360°$, the equation $\\operatorname{cosec}\\theta = 2.5$, giving your answers to one decimal place.", ["M1: $\\sin\\theta = 0.4$", "A1: $23.6°$", "A1: $156.4°$ (awrt, and no others)"], { arch: "m.reciprocal-trig" }],
      [2, 4, "The function g is defined by $g(x) = \\arcsin(3x - 1)$, with the largest possible domain. Find the domain of g, and the exact value of $x$ for which $g(x) = -\\dfrac{\\pi}{3}$.", ["M1: $-1 \\le 3x - 1 \\le 1$", "A1: $0 \\le x \\le \\dfrac23$", "M1: $3x - 1 = -\\dfrac{\\sqrt3}{2}$", "A1: $x = \\dfrac{2 - \\sqrt3}{6}$ oe"], { arch: "m.inverse-trig" }],
      [2, 7, "The curve $C$ has equation $y = \\sec x$ for $-90° < x < 270°$, $x \\ne 90°$.", [], { parts: [[3, "Sketch $C$, showing the coordinates of any turning points and the equation of the asymptote between the two branches.", ["B1: a $\\cup$-shaped branch above the $x$-axis and a $\\cap$-shaped branch below it", "B1: turning points $(0°, 1)$ and $(180°, -1)$", "B1: asymptote $x = 90°$"], { msFig: g([-95, 285], [-6, 6], { xt: [-90, 90, 180, 270], yt: [] }, [{ fn: "1/cos(x*pi/180)", from: -80, to: 80 }, { fn: "1/cos(x*pi/180)", from: 100, to: 260 }, { vline: 90, c: "accent3" }, { vline: -90, c: "accent3" }, { vline: 270, c: "accent3" }, { pt: [0, 1], label: "(0°, 1)", pos: "se" }, { pt: [180, -1], label: "(180°, −1)", pos: "ne" }], "Neither branch meets the $x$-axis.") }], [1, "Use your sketch to state the number of solutions of the equation $\\sec x = 2.5$ in this interval.", ["B1: 2 (the line $y = 2.5$ meets only the upper branch, twice)"]], [3, "Solve $\\sec x = 2.5$ for $-90° < x < 270°$, giving your answers to one decimal place.", ["M1: $\\cos x = 0.4$", "A1: $66.4°$", "A1: $-66.4°$ (and not $293.6°$, which is outside the interval)"]]], arch: "m.reciprocal-trig" }],
      [2, 7, "$h(x) = 2\\arctan x + \\dfrac{\\pi}{2}$, $x \\in \\mathbb{R}$.", [], { parts: [[3, "Sketch the graph of $y = h(x)$, giving the equations of its two asymptotes and the coordinates of the point where it crosses the $y$-axis.", ["B1: an increasing arctan shape, levelling off at both ends", "B1: asymptotes $y = -\\dfrac{\\pi}{2}$ and $y = \\dfrac{3\\pi}{2}$", "B1: $\\left(0, \\dfrac{\\pi}{2}\\right)$"], { msFig: g([-9, 9], [-2.6, 5.8], { xt: [], yt: [] }, [{ fn: "pi/2+2*atan(x)", from: -9, to: 9 }, { hline: -1.5708, c: "accent3", label: "y = −π/2" }, { hline: 4.7124, c: "accent3", label: "y = 3π/2" }, { pt: [0, 1.5708], label: "(0, π/2)", pos: "se" }], "The curve $y = h(x)$ between its asymptotes.") }], [2, "Solve the equation $h(x) = \\pi$.", ["M1: $\\arctan x = \\dfrac{\\pi}{4}$", "A1: $x = 1$"]], [2, "Find $h^{-1}(x)$, stating its domain.", ["B1: $h^{-1}(x) = \\tan\\left(\\dfrac{x}{2} - \\dfrac{\\pi}{4}\\right)$", "B1: $-\\dfrac{\\pi}{2} < x < \\dfrac{3\\pi}{2}$ (strict inequalities)"]]], arch: "m.inverse-trig" }],
      [3, 5, "Given that $x > 0$ and $\\arcsin 3x = \\arccos 4x$, use algebra to find the value of $x$.", ["M1: lets $\\theta = \\arcsin 3x = \\arccos 4x$", "A1: $\\sin\\theta = 3x$ and $\\cos\\theta = 4x$", "M1: uses $\\sin^2\\theta + \\cos^2\\theta = 1$ to form $9x^2 + 16x^2 = 1$", "A1: $x^2 = \\dfrac{1}{25}$", "A1: $x = \\dfrac15$ only, with $-\\dfrac15$ rejected because $x > 0$"], { arch: "m.inverse-trig" }],
      [3, 7, "$f(x) = 3\\operatorname{cosec}\\left(2x - \\dfrac{\\pi}{3}\\right)$, where $x$ is in radians.", [], { parts: [[2, "State the set of values of the constant $k$ for which $f(x) = k$ has at least one solution.", ["M1: uses $\\operatorname{cosec} \\ge 1$ or $\\operatorname{cosec} \\le -1$", "A1: $k \\ge 3$ or $k \\le -3$"]], [5, "Solve $f(x) = 2\\sqrt3$ for $0 < x < \\pi$, giving your answers in terms of $\\pi$.", ["M1: $\\sin\\left(2x - \\dfrac{\\pi}{3}\\right) = \\dfrac{3}{2\\sqrt3} = \\dfrac{\\sqrt3}{2}$", "A1: $2x - \\dfrac{\\pi}{3} = \\dfrac{\\pi}{3}$", "M1: second value $\\dfrac{2\\pi}{3}$, considering the interval $-\\dfrac{\\pi}{3} < 2x - \\dfrac{\\pi}{3} < \\dfrac{5\\pi}{3}$", "A1: $x = \\dfrac{\\pi}{3}$", "A1: $x = \\dfrac{\\pi}{2}$"]]], arch: "m.reciprocal-trig" }]
    ]
  };

})();

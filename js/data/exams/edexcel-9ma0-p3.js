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

})();

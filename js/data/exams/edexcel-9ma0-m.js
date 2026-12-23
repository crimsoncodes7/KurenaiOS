/* Kurenai OS — js/data/exams/edexcel-9ma0-m.js
   Edexcel A-level Mathematics (9MA0) Paper 3, the full Companion (roadmap
   5.8; invariant 130): Mechanics (Paper 3, Section B) (M6.1–M9.1).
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

  /* ================= M6.1 S.I. quantities and units ================= */
  L["M6.1"] = {
    archetypes: [
      { id: "m.units", title: "Convert the units, then use the formula", match: "convert|unit",
        rules: [
          "Put every number into metres, seconds, kilograms and newtons BEFORE the first formula.",
          "km h$^{-1}$ to m s$^{-1}$: multiply by 1000 and divide by 3600, which is the same as dividing by 3.6.",
          "A derived unit follows its definition: force is mass × acceleration, so 1 N = 1 kg m s$^{-2}$.",
          "If the question says \"stating the units\", the number alone does not score the final A1.",
          "After using $g = 9.8$, give 2 or 3 significant figures."],
        traps: [
          {text: "Dividing by 3600 but forgetting to multiply by 1000."},
          {text: "Using a mass in grams or tonnes in $F = ma$: a mass of 250 g is 0.25 kg."},
          {text: "Giving m s$^{-1}$ for an acceleration or N m$^{-1}$ for a moment. A moment is a force TIMES a distance: N m."}],
        variations: [
          { v: "A", t: "A speed in km/h and an acceleration", m: 3,
            q: "A lorry is moving along a straight horizontal road at 63 km h$^{-1}$. It brakes with constant deceleration and stops in 7 seconds. (a) Write 63 km h$^{-1}$ in m s$^{-1}$. (1) (b) Find the deceleration of the lorry, stating the units of your answer. (2)",
            steps: [
              ["(a) $\\frac{63 \\times 1000}{3600} = 17.5$ m s$^{-1}$", "B1", "Or $63 \\div 3.6$"],
              ["(b) $0 = 17.5 - 7a$", "M1", "$v = u + at$ with the speed in m s$^{-1}$"],
              ["$a = 2.5$ m s$^{-2}$", "A1", "The units are needed; 2.5 alone is A0"]],
            trap: "$63 \\div 7 = 9$ mixes hours and seconds: its unit is km h$^{-1}$ s$^{-1}$, and it scores M0." },
          { v: "B", t: "Tonnes and kilonewtons", m: 5,
            q: "A boat of mass 3.5 tonnes starts from rest and moves in a straight line. The resultant force on the boat is constant and has magnitude 1.4 kN. Find the speed of the boat after 30 seconds, giving your answer in km h$^{-1}$.",
            steps: [
              ["$3.5$ tonnes $= 3500$ kg and $1.4$ kN $= 1400$ N", "B1", "Both conversions"],
              ["$1400 = 3500a$, so $a = 0.4$", "M1", "$F = ma$ in N and kg"],
              ["$v = 0 + 0.4 \\times 30 = 12$ m s$^{-1}$", "M1 A1", "$v = u + at$ with their $a$"],
              ["$12 \\times 3.6 = 43.2$ km h$^{-1}$", "A1", "Accept 43"]] },
          { v: "C", t: "Build a unit, then test a formula with units", m: 5,
            q: "(a) Write the newton in terms of kilograms, metres and seconds. (1) (b) Hence write the unit of a moment in terms of kilograms, metres and seconds. (2) (c) A student writes the formula $v^2 = u + 2as$. By considering units, show that the student's formula cannot be correct. (2)",
            steps: [
              ["(a) $F = ma$, so 1 N = 1 kg m s$^{-2}$", "B1", ""],
              ["(b) Moment = force × distance", "M1", "Their unit of force × m"],
              ["kg m$^2$ s$^{-2}$", "A1", ""],
              ["(c) $v^2$ and $2as$ both have units m$^2$ s$^{-2}$", "M1", "Finds the units of at least two terms"],
              ["$u$ has units m s$^{-1}$, and quantities with different units cannot be added, so the formula is wrong.", "A1", "A clear conclusion; the correct term is $u^2$"]] },
          { v: "D", t: "Grams and centimetres in a moment", m: 3,
            q: "A light ruler rests on a pivot. A mass of 250 g hangs from the ruler at a horizontal distance of 36 cm from the pivot. Find the magnitude of the moment of the weight about the pivot, stating the units of your answer.",
            steps: [
              ["$250$ g $= 0.25$ kg and $36$ cm $= 0.36$ m", "B1", "Both conversions"],
              ["$0.25 \\times 9.8 \\times 0.36$", "M1", "Weight × distance; $g$ must be there"],
              ["$= 0.88$ N m", "A1", "0.88 or 0.882, with the units"]] }
        ] },
      { id: "m.modelling", title: "Say what a modelling assumption means, or improve the model", match: "model|limitation|refine",
        rules: [
          "An assumption must be turned into what it lets you DO: \"inextensible\" means the two particles have the same acceleration.",
          "A refinement changes the model: include air resistance, wind or spin, use a more accurate $g$, give the object a size.",
          "Give ONE refinement, in context, and stop. A wrong extra loses the mark.",
          "\"How would the answer change?\" needs a direction (greater or less) and a reason."],
        traps: [
          {text: "Offering the weight or the mass of the object as a refinement: it is already in the model."},
          {text: "Saying \"it would be more accurate\" when asked how a value changes. Say greater or less."},
          {text: "Explaining \"light\" as \"it does not weigh much\". Say what follows: the tension is the same all along the string."}],
        variations: [
          { v: "A", t: "What each word lets you assume", m: 3,
            q: "A tractor pulls a log along level ground by a horizontal rope. The log is modelled as a particle and the rope as a light inextensible string. Explain what is assumed by modelling (a) the log as a particle, (1) (b) the rope as light, (1) (c) the rope as inextensible. (1)",
            steps: [
              ["(a) The size of the log is ignored: its mass acts at one point, and so do all the forces on it.", "B1", "Or: rotation and air resistance from its shape are ignored"],
              ["(b) The mass of the rope is ignored, so the tension is the same all along the rope.", "B1", "\"Has no mass\" is enough"],
              ["(c) The rope does not stretch, so the tractor and the log have the same speed and the same acceleration.", "B1", "\"Does not stretch\" is enough"]] },
          { v: "B", t: "A value, then how it changes", m: 4,
            q: "A toy rocket is fired vertically upwards from ground level with speed $U$ m s$^{-1}$ and just reaches a height of 30 m. In a model the rocket is a particle moving freely under gravity. (a) Find the value of $U$. (2) In a refined model, air resistance is included. (b) State, with a reason, how the value of $U$ would change if the rocket is still to reach 30 m. (1) (c) Suggest one further refinement to the model. (1)",
            steps: [
              ["(a) $0 = U^2 - 2 \\times 9.8 \\times 30$", "M1", "$v^2 = u^2 + 2as$ with $v = 0$"],
              ["$U = 24$", "A1", "24 or 24.2"],
              ["(b) $U$ would be greater, because air resistance also slows the rocket as it rises.", "B1", "Direction AND reason"],
              ["(c) For example: include the effect of wind.", "B1", "Or a more accurate value of $g$; the size or spin of the rocket. Not its mass"]] },
          { v: "C", t: "Two values of g and the accuracy", m: 5,
            q: "A hammer falls from rest from the top of a building and reaches the ground 2.5 seconds later. It is modelled as a particle moving freely under gravity. (a) Find the height of the building, using $g = 9.8$ m s$^{-2}$. (2) (b) Explain why it would not be sensible to give the answer as 30.625 m. (1) A second student uses $g = 10$ m s$^{-2}$. (c) Find the difference between the two students' heights. (1) (d) State why the value of $g$ is not exactly the same everywhere. (1)",
            steps: [
              ["(a) $s = \\frac{1}{2} \\times 9.8 \\times 2.5^2$", "M1", "$s = ut + \\frac{1}{2}at^2$ with $u = 0$"],
              ["$= 31$ m", "A1", "31 or 30.6"],
              ["(b) 9.8 is itself only given to 2 significant figures, so the answer cannot be trusted to 5.", "B1", "Refers to the accuracy of $g$ (or of the time)"],
              ["(c) $\\frac{1}{2} \\times 10 \\times 2.5^2 = 31.25$ m, a difference of about 0.6 m", "B1", "Accept 0.625"],
              ["(d) $g$ depends on the place: it is a little larger at the poles than at the equator.", "B1", "Any mention of location or height above sea level"]] }
        ] }
    ],
    practice: [
      [1, 2, "A train travels at 162 km h$^{-1}$. A runner has a speed of 6.5 m s$^{-1}$.", [], { parts: [
        [1, "Find the speed of the train in m s$^{-1}$.", ["B1: 45 m s$^{-1}$"]],
        [1, "Find the speed of the runner in km h$^{-1}$.", ["B1: 23.4 km h$^{-1}$"]]],
        arch: "m.units"}],
      [1, 2, "A picture hangs at rest from a wire that passes over a nail. The wire is modelled as a light string and the nail as a smooth peg. State what each of the words \"light\" and \"smooth\" allows you to assume about the tension in the wire.",
        ["B1: light: the wire has no mass, so the tension does not change along a straight part of it", "B1: smooth: there is no friction at the nail, so the tension is the same on both sides of it"], {arch: "m.modelling"}],
      [2, 5, "The total mass of a cyclist and her bicycle is 78 kg. She starts from rest on a straight horizontal road and reaches 27 km h$^{-1}$ in 5 seconds. In a model her acceleration is constant.", [], { parts: [
        [3, "Find the magnitude of the resultant force on the cyclist and her bicycle, stating the units of your answer.", ["B1: $27$ km h$^{-1} = 7.5$ m s$^{-1}$", "M1: $a = \\frac{7.5}{5} = 1.5$ and $F = 78 \\times 1.5$", "A1: 117 N (accept 120 N)"]],
        [2, "Explain why the assumption of constant acceleration may not be realistic, and state how the graph of her speed against time would then differ from the graph in the model.", ["B1: for example, she tires, or air resistance grows as she speeds up, so her acceleration falls", "B1: the graph is a curve whose gradient decreases, not a straight line"]]],
        arch: "m.modelling"}],
      [2, 4, "The resistance, $F$ newtons, to the motion of a car is modelled by $F = kv^2$, where $v$ m s$^{-1}$ is the speed of the car and $k$ is a constant.", [], { parts: [
        [2, "Find the units of $k$ in terms of kilograms, metres and seconds only.", ["M1: $\\frac{\\text{kg m s}^{-2}}{\\text{m}^2\\text{ s}^{-2}}$", "A1: kg m$^{-1}$"]],
        [2, "When the car moves at 54 km h$^{-1}$ the resistance is 36 N. Find the value of $k$.", ["M1: $54$ km h$^{-1} = 15$ m s$^{-1}$ used in $36 = k \\times 15^2$", "A1: $k = 0.16$"]]],
        arch: "m.units"}],
      [2, 3, "A box slides across a horizontal floor and comes to rest. In a model the box is a particle and the only horizontal force on it is a constant friction force.", [], { parts: [
        [1, "State one limitation of modelling the box as a particle.", ["B1: the size and shape of the box are ignored, so it cannot tip or turn, and air resistance on it is ignored"]],
        [2, "In a refined model, air resistance is included. State, with a reason, how the distance the box slides would change.", ["M1: air resistance also acts against the motion, so the deceleration is greater", "A1: the distance is less"]]],
        arch: "m.modelling"}],
      [3, 6, "A crane lifts a container of mass 4.2 tonnes vertically from rest. The container rises 4.5 m in the first 6 seconds with constant acceleration. The cable is modelled as a light inextensible string.", [], { parts: [
        [4, "Find the tension in the cable, giving your answer in kN.", ["M1: $4.5 = \\frac{1}{2}a \\times 6^2$, so $a = 0.25$", "B1: mass $= 4200$ kg", "M1: $T - 4200 \\times 9.8 = 4200 \\times 0.25$", "A1: 42 kN (42 or 42.2)"]],
        [2, "In reality the cable is not light. Explain how the tension at the top of the cable would compare with your answer.", ["M1: the top of the cable must also support and accelerate the cable itself", "A1: so the tension at the top is greater"]]],
        arch: "m.units"}],
      [3, 6, "A speed camera takes two pictures of a car, 1.5 seconds apart. The car moves 45 m along a straight road between the pictures. In a model the car has constant acceleration, and its speed at the first picture is 90 km h$^{-1}$. The speed limit is 112 km h$^{-1}$.", [], { parts: [
        [4, "Use the model to show that the car is moving faster than the speed limit at the second picture.", ["B1: $90$ km h$^{-1} = 25$ m s$^{-1}$", "M1: $45 = \\frac{1}{2}(25 + v) \\times 1.5$", "A1: $v = 35$ m s$^{-1}$", "A1: $35 \\times 3.6 = 126$ km h$^{-1}$, which is more than 112"]],
        [2, "The driver says that the acceleration was not constant. Explain why, even if she is right, her average speed between the pictures shows she was close to the limit, and state what the pictures alone cannot show.", ["B1: her average speed was $\\frac{45}{1.5} = 30$ m s$^{-1} = 108$ km h$^{-1}$, whatever the acceleration", "B1: the pictures alone do not show her speed at one instant, only the average over 1.5 seconds"]]],
        arch: "m.units"}]
    ]
  };

  /* ================= M7.1 The language of kinematics ================= */
  L["M7.1"] = {
    archetypes: [
      { id: "m.distance-displacement", title: "Distance or displacement, speed or velocity, when the motion turns round", match: "total distance|returns|language|displacement",
        rules: [
          "Choose a positive direction and write it down. Every displacement, velocity and acceleration then carries its sign.",
          "Displacement uses the start and the end only. Distance needs every turning point: find when $v = 0$ and split the motion there.",
          "Add the lengths of the pieces: each is $|x_{\\text{later}} - x_{\\text{earlier}}|$.",
          "Average speed = total distance ÷ total time. Average velocity = displacement ÷ total time.",
          "A condition on SPEED is two conditions on velocity: speed at least 14 means $v \\ge 14$ or $v \\le -14$."],
        traps: [
          {text: "Giving the displacement when the distance is asked for: one use of $s = ut + \\frac{1}{2}at^2$ across a turning point is a displacement."},
          {text: "Finding only the time on the way up when a speed condition also holds on the way down."},
          {text: "Leaving a negative distance, height or speed as the final answer."},
          {text: "Saying that a negative acceleration always means slowing down. If $v$ is also negative the object is speeding up."}],
        variations: [
          { v: "A", t: "Displacement and distance for a throw", m: 6,
            q: "A ball is thrown vertically upwards from the edge of a high platform with speed 19.6 m s$^{-1}$ and moves freely under gravity. For the first 3 seconds of the motion, find (a) the displacement of the ball from its starting point, (2) (b) the total distance travelled by the ball. (4)",
            steps: [
              ["(a) Up positive: $s = 19.6 \\times 3 - \\frac{1}{2} \\times 9.8 \\times 3^2$", "M1", "$a = -9.8$ if $u$ is positive"],
              ["$= 14.7$ m upwards", "A1", "Accept 15 m"],
              ["(b) At the top $0 = 19.6 - 9.8t$, so $t = 2$", "M1", "The turning point is inside the 3 seconds, so split there"],
              ["Height gained: $19.6 \\times 2 - 4.9 \\times 2^2 = 19.6$ m", "A1", ""],
              ["Falls back $19.6 - 14.7 = 4.9$ m; total $19.6 + 4.9$", "M1", "Adds the two lengths"],
              ["$= 24.5$ m", "A1", "24.5, or 25"]],
            trap: "14.7 m is not the distance: the ball has already come back 4.9 m." },
          { v: "B", t: "Average speed and average velocity on a line", m: 5,
            q: "A robot moves along a straight track. Its position, $x$ metres, is measured from a point $O$ on the track. It moves in a straight line from $x = -3$ to $x = 9$ in 8 seconds, then at once back to $x = -7$ in a further 16 seconds. For the whole motion find (a) the total distance travelled, (1) (b) the displacement, (1) (c) the average speed, (1) (d) the average velocity. (2)",
            steps: [
              ["(a) $12 + 16 = 28$ m", "B1", "Each piece counted positive"],
              ["(b) $-7 - (-3) = -4$ m", "B1", "End minus start; the sign is needed"],
              ["(c) $\\frac{28}{24} = 1.17$ m s$^{-1}$", "B1ft", "Their distance over 24; accept $\\frac{7}{6}$"],
              ["(d) $\\frac{-4}{24}$", "M1", "Their displacement over the total time"],
              ["$= -0.167$ m s$^{-1}$", "A1", "Accept $-\\frac{1}{6}$, or 0.167 in the negative direction"]] },
          { v: "C", t: "How long the speed is at least a value", m: 5,
            q: "A stone is thrown vertically upwards from the top of a cliff with speed 29.4 m s$^{-1}$. It moves freely under gravity and hits the sea 7 seconds later. Find the total time for which the speed of the stone is at least 14.7 m s$^{-1}$.",
            steps: [
              ["$v = 29.4 - 9.8t$", "M1", "Up positive"],
              ["$v = 14.7$ when $t = 1.5$", "A1", "On the way up"],
              ["$v = -14.7$ when $t = 4.5$", "A1", "On the way down: the same speed"],
              ["Speed is at least 14.7 for $0 \\le t \\le 1.5$ and $4.5 \\le t \\le 7$", "M1", "Two intervals, the second ending at the sea"],
              ["$1.5 + 2.5 = 4$ s", "A1", ""]],
            trap: "$4.5 - 1.5 = 3$ s is the time for which the speed is LESS than 14.7." },
          { v: "D", t: "Read the signs", m: 4,
            q: "A particle moves along a straight line. At one instant its velocity is $-6$ m s$^{-1}$ and its acceleration is $-2$ m s$^{-2}$. (a) State the speed of the particle at this instant. (1) (b) Explain whether the particle is speeding up or slowing down. (2) (c) The acceleration stays constant. Find the speed of the particle 4 seconds later. (1)",
            steps: [
              ["(a) 6 m s$^{-1}$", "B1", "A speed is never negative"],
              ["(b) The velocity and the acceleration have the same sign, so they act in the same direction", "M1", "Compares the directions"],
              ["The particle is speeding up", "A1", "Depends on the reason"],
              ["(c) $v = -6 - 2 \\times 4 = -14$, so the speed is 14 m s$^{-1}$", "B1", ""]] }
        ] },
      { id: "m.position-direction", title: "Distance, speed and bearing from a position or velocity vector", match: "bearing|position vector",
        rules: [
          "Distance from $O$ is $|\\mathbf{r}|$. Speed is $|\\mathbf{v}|$. Both use Pythagoras on the components.",
          "The displacement from $A$ to $B$ is $\\mathbf{r}_B - \\mathbf{r}_A$.",
          "The direction of motion is the direction of $\\mathbf{v}$, never of $\\mathbf{r}$.",
          "For a bearing: sketch the vector, find one acute angle with $\\tan^{-1}$, then turn it into a clockwise angle from north, with three figures."],
        traps: [
          {text: "Reading the direction of motion from the position vector."},
          {text: "Giving the angle to $\\mathbf{i}$ as the bearing. $\\mathbf{i}$ is east, which is 090°."},
          {text: "Subtracting the wrong way round: $\\mathbf{r}_A - \\mathbf{r}_B$ points from $B$ to $A$."}],
        variations: [
          { v: "A", t: "Distance and bearing of a point", m: 4,
            q: "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] A buoy has position vector $(-9\\mathbf{i} + 12\\mathbf{j})$ m relative to a lighthouse $O$. Find (a) the distance of the buoy from $O$, (2) (b) the bearing of the buoy from $O$, to the nearest degree. (2)",
            steps: [
              ["(a) $\\sqrt{(-9)^2 + 12^2}$", "M1", "Pythagoras"],
              ["$= 15$ m", "A1", ""],
              ["(b) West of north by $\\tan^{-1}\\frac{9}{12} = 36.9°$", "M1", "Any correct acute angle, for example 53.1° to $-\\mathbf{i}$"],
              ["$360° - 36.9° = 323°$", "A1", "awrt 323°"]] },
          { v: "B", t: "Speed and direction of motion", m: 4,
            q: "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] A hiker walks with constant velocity $(2.5\\mathbf{i} - 6\\mathbf{j})$ km h$^{-1}$. Find (a) her speed, (2) (b) the bearing on which she is walking. (2)",
            steps: [
              ["(a) $\\sqrt{2.5^2 + 6^2}$", "M1", ""],
              ["$= 6.5$ km h$^{-1}$", "A1", ""],
              ["(b) $\\tan^{-1}\\frac{6}{2.5} = 67.4°$ south of east", "M1", "Or $\\tan^{-1}\\frac{2.5}{6} = 22.6°$ east of south"],
              ["$90° + 67.4° = 157°$", "A1", "awrt 157°"]] },
          { v: "C", t: "From one point to another", m: 6,
            q: "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] Relative to a port, the position vectors of two ships $A$ and $B$ are $(4\\mathbf{i} + \\mathbf{j})$ km and $(-\\mathbf{i} - 11\\mathbf{j})$ km. (a) Find the distance between the ships. (3) (b) Find the bearing of $B$ from $A$. (2) (c) Ship $A$ sails directly to $B$, which stays at rest, in 2.5 hours. Find the average speed of $A$. (1)",
            steps: [
              ["(a) $\\overrightarrow{AB} = (-\\mathbf{i} - 11\\mathbf{j}) - (4\\mathbf{i} + \\mathbf{j}) = -5\\mathbf{i} - 12\\mathbf{j}$", "M1", "$\\mathbf{r}_B - \\mathbf{r}_A$"],
              ["$\\sqrt{5^2 + 12^2}$", "M1", "Magnitude of their difference"],
              ["$= 13$ km", "A1", ""],
              ["(b) South-west quarter: $\\tan^{-1}\\frac{5}{12} = 22.6°$ past south", "M1", ""],
              ["$180° + 22.6° = 203°$", "A1", "awrt 203°"],
              ["(c) $\\frac{13}{2.5} = 5.2$ km h$^{-1}$", "B1ft", "Their 13 over 2.5"]],
            trap: "$\\overrightarrow{BA} = 5\\mathbf{i} + 12\\mathbf{j}$ gives 023°, the bearing of $A$ from $B$." }
        ] }
    ],
    practice: [
      [1, 3, "A lift moves up 24 m, then at once down 33 m. The whole motion takes 30 seconds. Find the total distance travelled by the lift, its displacement from its starting point, and its average speed.",
        ["B1: distance $= 57$ m", "B1: displacement $= -9$ m, or 9 m below the start", "B1: average speed $= \\frac{57}{30} = 1.9$ m s$^{-1}$"], {arch: "m.distance-displacement"}],
      [1, 2, "A car moves along a straight road. At one instant its velocity is $-12$ m s$^{-1}$ and its acceleration is 3 m s$^{-2}$. State the speed of the car, and explain whether it is speeding up or slowing down.",
        ["B1: 12 m s$^{-1}$", "B1: slowing down, because the acceleration is in the opposite direction to the velocity"], {arch: "m.distance-displacement"}],
      [2, 7, "A stone is thrown vertically upwards with speed 12.25 m s$^{-1}$ from the edge of a cliff. It moves freely under gravity and hits the sea 5 seconds after it is thrown.", [], { parts: [
        [3, "Find the height of the edge of the cliff above the sea.", ["M1: $s = 12.25 \\times 5 - \\frac{1}{2} \\times 9.8 \\times 5^2$", "A1: $s = -61.25$", "A1: 61 m (61 or 61.3), given as a positive height"]],
        [4, "Find the total distance travelled by the stone.", ["M1: $0 = 12.25^2 - 2 \\times 9.8h$, or $t = 1.25$ at the top", "A1: $h = 7.656\\ldots$", "M1: $2 \\times 7.656\\ldots + 61.25$", "A1: 77 m (77 or 76.6)"]]],
        arch: "m.distance-displacement"}],
      [2, 5, "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] A drone is at the point with position vector $(7\\mathbf{i} - 24\\mathbf{j})$ m relative to its base $O$.", [], { parts: [
        [3, "Find the distance and the bearing of the drone from $O$.", ["B1: 25 m", "M1: $\\tan^{-1}\\frac{24}{7} = 73.7°$ south of east", "A1: 164° (awrt)"]],
        [2, "The drone flies in a straight line back to $O$ in 5 seconds. Find its average velocity as a vector.", ["M1: displacement $-7\\mathbf{i} + 24\\mathbf{j}$ divided by 5", "A1: $(-1.4\\mathbf{i} + 4.8\\mathbf{j})$ m s$^{-1}$"]]],
        arch: "m.position-direction"}],
      [2, 6, "A ball is thrown vertically upwards with speed 21 m s$^{-1}$ and moves freely under gravity.", [], { parts: [
        [3, "Find the total time for which the speed of the ball is less than 7 m s$^{-1}$.", ["M1: $21 - 9.8t = 7$ and $21 - 9.8t = -7$", "A1: $t = 1.428\\ldots$ and $t = 2.857\\ldots$", "A1: 1.4 s (1.4 or 1.43)"]],
        [3, "Find the distance the ball travels during this time.", ["M1: $0 = 7^2 - 2 \\times 9.8h$ for the part below the top", "A1: $h = 2.5$", "A1: up 2.5 m and down 2.5 m, so 5 m"]]],
        arch: "m.distance-displacement"}],
      [3, 8, "A particle moves along a straight line with constant acceleration $-3$ m s$^{-2}$. At time $t = 0$ it passes through a point $O$ with velocity 12 m s$^{-1}$.", [], { parts: [
        [2, "Find the greatest distance of the particle from $O$ in the positive direction.", ["M1: $0 = 12^2 - 2 \\times 3s$, or $t = 4$ used", "A1: 24 m"]],
        [2, "Find the time when the particle returns to $O$.", ["M1: $0 = 12t - 1.5t^2$", "A1: $t = 8$ (not 0)"]],
        [4, "Find the average speed of the particle for $0 \\le t \\le 10$.", ["M1: when $t = 10$, $s = 120 - 150 = -30$", "M1: distance $= 24 + 24 + 30$", "A1: 78 m", "A1: 7.8 m s$^{-1}$"]]],
        arch: "m.distance-displacement"}],
      [3, 8, "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north, and position vectors are relative to a harbour $O$.] A boat moves with constant velocity. At noon its position vector is $(3\\mathbf{i} - 2\\mathbf{j})$ km and at 14:30 it is $(-9\\mathbf{i} + 3\\mathbf{j})$ km.", [], { parts: [
        [4, "Find the speed of the boat and the bearing on which it is moving.", ["M1: $\\frac{1}{2.5}(-12\\mathbf{i} + 5\\mathbf{j}) = -4.8\\mathbf{i} + 2\\mathbf{j}$", "A1: 5.2 km h$^{-1}$", "M1: $\\tan^{-1}\\frac{2}{4.8} = 22.6°$ north of west", "A1: 293° (awrt)"]],
        [4, "Find the time when the boat is due south of $O$, and its distance from $O$ at that time.", ["M1: due south means the $\\mathbf{i}$-component is zero: $3 - 4.8t = 0$", "A1: $t = 0.625$ hours, about 12:37 or 12:38", "M1: $\\mathbf{j}$-component $-2 + 2 \\times 0.625$", "A1: 0.75 km (it is negative, so south, as the question says)"]]],
        arch: "m.position-direction"}]
    ]
  };

  /* ================= M7.2 Kinematics graphs ================= */
  L["M7.2"] = {
    archetypes: [
      { id: "m.speed-time",
        rules: [
          "Gradient of a velocity–time graph = acceleration. Area between the graph and the time axis = displacement.",
          "Mark every known time and speed on the graph, name the unknown, then write total area = total distance.",
          "The acceleration changes between stages, so use suvat one stage at a time, never once for the whole journey.",
          "Area below the time axis is a negative displacement; for a distance, count it as positive.",
          "A sketch needs straight lines, the axes named, and each known speed and time marked. A stop ends ON the time axis."],
        traps: [
          {text: "Leaving out the $\\frac{1}{2}$ in the area of a triangle or a trapezium."},
          {text: "Using the time a stage ENDS as the length of the stage."},
          {text: "Two vehicles that start at different times: forgetting to subtract the delay from one of them."},
          {text: "Keeping both roots of a quadratic when one makes a stage longer than the whole journey."}],
        variations: [
          { v: "A", t: "Sketch, then find the total time", m: 7,
            q: "A tram travels along a straight horizontal track between two stops 1435 m apart. It starts from rest and accelerates uniformly for 20 seconds until its speed is 14 m s$^{-1}$. It moves at this speed, then decelerates uniformly for 35 seconds and comes to rest at the second stop. (a) Sketch a velocity–time graph for the journey. (2) (b) Find the total time for the journey. (3) (c) Find the deceleration of the tram. (2)",
            steps: [
              ["(a) A trapezium that starts at the origin and ends on the time axis", "B1", "Three straight lines", {x: [0, 143.0], y: [0, 17.5], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [20, {v: 95, label: "20 + T"}, {v: 130, label: "55 + T"}], yt: [14]}, items: [{line: [[0, 0], [20, 14]], c: "accent", w: 2.4}, {line: [[20, 14], [95, 14]], c: "accent", w: 2.4}, {line: [[95, 14], [130, 0]], c: "accent", w: 2.4}], cap: "$T$ is the time at constant speed."}],
              ["14, 20 and the 35-second stage shown", "B1", "Known values marked"],
              ["(b) Constant speed for $T$ s: $\\frac{1}{2} \\times 20 \\times 14 + 14T + \\frac{1}{2} \\times 35 \\times 14 = 1435$", "M1 A1", "All three parts; the $\\frac{1}{2}$ is needed on both triangles"],
              ["$T = 75$, so the total time is $20 + 75 + 35 = 130$ s", "A1", ""],
              ["(c) $\\frac{14}{35}$", "M1", "Size of the gradient of the last line"],
              ["$= 0.4$ m s$^{-2}$", "A1", ""]],
            methods: [
              {name: "One trapezium", when: "Quickest when the total time is wanted", lines: [["Total time $X$, so constant speed for $X - 55$", ""], ["$\\frac{1}{2}(X + X - 55) \\times 14 = 1435$", "M1 A1"], ["$X = 130$", "A1"]], rec: true},
              {name: "Triangle, rectangle, triangle", when: "Clearest when the stages have different information", lines: [["$140 + 14T + 245 = 1435$", "M1 A1"], ["$T = 75$, total 130 s", "A1"]]}] },
          { v: "B", t: "Two accelerations, no constant speed", m: 6,
            q: "A window-cleaning platform moves vertically up a building. It accelerates from rest at 1.5 m s$^{-2}$ until its speed is $V$ m s$^{-1}$, then immediately decelerates at 1 m s$^{-2}$ until it comes to rest. It rises 30 m in total. (a) Find the value of $V$. (4) (b) Find the total time taken. (2)",
            steps: [
              ["(a) Times of the two stages: $\\frac{V}{1.5}$ and $\\frac{V}{1}$", "M1", "Speed ÷ acceleration for each stage"],
              ["$\\frac{1}{2}V\\left(\\frac{V}{1.5} + V\\right) = 30$", "M1 A1", "Area of the whole triangle"],
              ["$\\frac{5V^2}{6} = 30$, so $V = 6$", "A1", "Positive root only", {x: [0, 11.0], y: [0, 7.5], w: 480, h: 190, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [4, 10], yt: [6]}, items: [{poly: [[0, 0], [0, 0], [4, 6], [10, 0], [10, 0]], fill: "accent", alpha: 0.14, c: "line", w: 0.1}, {line: [[0, 0], [4, 6]], c: "accent", w: 2.4}, {line: [[4, 6], [10, 0]], c: "accent", w: 2.4}], cap: "Up to 6 m s$^{-1}$ in 4 s, down to rest in 6 s: area 30 m."}],
              ["(b) $\\frac{6}{1.5} + \\frac{6}{1}$", "M1", "Adds the two times"],
              ["$= 10$ s", "A1", ""]] },
          { v: "C", t: "One vehicle catches another", m: 8,
            q: "At time $t = 0$ a car passes a motorcycle at rest beside a straight road. The car moves at a constant speed of 24 m s$^{-1}$. When $t = 4$ the motorcycle starts to move in the same direction. It accelerates uniformly for 10 seconds to a speed of 30 m s$^{-1}$, then moves at this constant speed. The motorcycle passes the car when $t = T$. (a) Sketch, on the same axes, the speed–time graphs of the car and the motorcycle for $0 \\le t \\le T$. (3) (b) Find the value of $T$. (4) (c) Find the distance from the starting point of the motorcycle to the place where it passes the car. (1)",
            steps: [
              ["(a) Car: a horizontal line at 24", "B1", "", {x: [0, 49.5], y: [0, 37], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [4, 14, {v: 45, label: "T"}], yt: [24, 30]}, items: [{line: [[0, 24], [45, 24]], c: "accent", w: 2.4}, {line: [[4, 0], [14, 30]], c: "accent2", w: 2.4}, {line: [[14, 30], [45, 30]], c: "accent2", w: 2.4}, {text: [30, 20.5], t: "car", c: "accent", b: true, size: 12}, {text: [30, 33.5], t: "motorcycle", c: "accent2", b: true, size: 12}], cap: "The two areas are equal at $t = T$."}],
              ["Motorcycle: starts on the time axis at $t = 4$, rises to 30, then horizontal above the car's line", "B1", "Shape"],
              ["4, 14, 24, 30 marked", "B1", ""],
              ["(b) Distances are equal: $24T = \\frac{1}{2} \\times 10 \\times 30 + 30(T - 14)$", "M1 A1 A1", "M1 for equating two areas; A1 for each side"],
              ["$24T = 30T - 270$, so $T = 45$", "A1", ""],
              ["(c) $24 \\times 45 = 1080$ m", "B1ft", "Their $T$"]],
            trap: "$30(T - 10)$ forgets the 4-second delay: the constant speed starts at $t = 14$." },
          { v: "D", t: "A graph that goes below the axis", m: 5,
            q: "The figure shows the velocity–time graph of a particle moving along a straight line. The particle starts at a point $O$ at time $t = 0$. (a) Find the acceleration of the particle for $0 \\le t \\le 6$. (1) (b) Find the total distance travelled by the particle in the first 6 seconds. (2) After $t = 6$ the velocity stays at $-3$ m s$^{-1}$. (c) Find the value of $t$ when the particle returns to $O$. (2)",
            fig: {x: [0, 8], y: [-5.16, 12.0], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [6], yt: [9, -3]}, items: [{line: [[0, 9], [6, -3]], c: "accent", w: 2.4}]},
            steps: [
              ["(a) $\\frac{-3 - 9}{6} = -2$ m s$^{-2}$", "B1", "The gradient, with its sign"],
              ["(b) The line crosses the axis at $t = 4.5$: areas $\\frac{1}{2} \\times 4.5 \\times 9 = 20.25$ and $\\frac{1}{2} \\times 1.5 \\times 3 = 2.25$", "M1", "Finds both areas"],
              ["$20.25 + 2.25 = 22.5$ m", "A1", "Both counted positive"],
              ["(c) At $t = 6$ it is $20.25 - 2.25 = 18$ m from $O$, so it needs $\\frac{18}{3} = 6$ s more", "M1", "Displacement, not distance"],
              ["$t = 12$", "A1", ""]] },
          { v: "E", t: "The speed at the finish", m: 5,
            q: "A skier moves in a straight line down a slope 361 m long. Her speed increases uniformly from 5 m s$^{-1}$ at time $t = 0$ to 17 m s$^{-1}$ at $t = 8$ seconds. She moves at 17 m s$^{-1}$ until $t = 20$, then decelerates uniformly and reaches the end of the slope with speed $U$ m s$^{-1}$ at $t = 26$. Find the value of $U$.",
            steps: [
              ["First 8 s: $\\frac{1}{2}(5 + 17) \\times 8 = 88$ m", "M1 A1", "A trapezium: she does not start from rest"],
              ["Next 12 s: $17 \\times 12 = 204$ m", "B1", ""],
              ["$88 + 204 + \\frac{1}{2}(17 + U) \\times 6 = 361$", "M1", "All three areas = 361", {x: [0, 28.6], y: [0, 21.25], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [8, 20, 26], yt: [5, 17]}, items: [{line: [[0, 5], [8, 17]], c: "accent", w: 2.4}, {line: [[8, 17], [20, 17]], c: "accent", w: 2.4}, {line: [[20, 17], [26, 6]], c: "accent", w: 2.4}, {pt: [26, 6], label: "U", pos: "e", r: 3}], cap: "Three areas that add to 361 m."}],
              ["$17 + U = 23$, so $U = 6$", "A1", ""]] }
        ] },
      { id: "m.displacement-time", title: "Displacement–time graphs: read, sketch, convert", match: "displacement-time|distance-time",
        rules: [
          "Gradient of a displacement–time graph = velocity. Of a distance–time graph = speed.",
          "Horizontal line: at rest. Straight sloping line: constant velocity. Curve: the velocity is changing.",
          "At one instant on a curve, the velocity is the gradient of the tangent there.",
          "To sketch from a velocity–time graph: find the displacement at the end of each stage (areas), plot those points, then join them with the right shapes."],
        traps: [
          {text: "Reading the height of a displacement–time graph as the speed."},
          {text: "Joining an accelerating stage with a straight line. It must curve, and it must join the next stage with no corner."},
          {text: "Average speed over a journey with a return leg: use the total distance, not the final displacement."}],
        variations: [
          { v: "A", t: "Read a displacement–time graph", m: 5,
            q: "The figure shows the displacement–time graph of a delivery robot moving along a straight corridor. (a) Write down the velocity of the robot in each of the three stages. (3) (b) Find the average speed of the robot for the whole 26 seconds. (2)",
            fig: {x: [0, 28.6], y: [-30.8, 55.0], w: 480, h: 210, axes: {x: "t (s)", y: "s (m)", xt: [10, 16, 26], yt: [40, -20]}, items: [{line: [[0, 0], [10, 40]], c: "accent", w: 2.4}, {line: [[10, 40], [16, 40]], c: "accent", w: 2.4}, {line: [[16, 40], [26, -20]], c: "accent", w: 2.4}]},
            steps: [
              ["(a) First stage: $\\frac{40}{10} = 4$ m s$^{-1}$", "B1", ""],
              ["Second stage: 0", "B1", "Horizontal, so at rest"],
              ["Third stage: $\\frac{-20 - 40}{10} = -6$ m s$^{-1}$", "B1", "The sign is needed for a velocity"],
              ["(b) Total distance $= 40 + 60 = 100$ m, so $\\frac{100}{26}$", "M1", "Distance, not displacement"],
              ["$= 3.85$ m s$^{-1}$", "A1", "awrt 3.8 or 3.85"]] },
          { v: "B", t: "From speed–time to distance–time", m: 6,
            q: "A bus starts from rest and accelerates uniformly for 10 seconds to a speed of 12 m s$^{-1}$. It moves at this speed until $t = 40$ seconds, then decelerates uniformly to rest at $t = 55$ seconds. (a) Find the distance travelled by the bus in each of the three stages. (3) (b) Sketch a distance–time graph for the motion. (3)",
            steps: [
              ["(a) $\\frac{1}{2} \\times 10 \\times 12 = 60$ m", "B1", ""],
              ["$30 \\times 12 = 360$ m", "B1", ""],
              ["$\\frac{1}{2} \\times 15 \\times 12 = 90$ m", "B1", ""],
              ["(b) First stage: a curve from the origin, getting steeper", "B1", "", {x: [0, 61], y: [0, 620], w: 480, h: 230, axes: {x: "t (s)", y: "s (m)", xt: [10, 40, 55], yt: [60, 420, 510]}, items: [{fn: "0.6*x^2", from: 0, to: 10, c: "accent", w: 2.4}, {line: [[10, 60], [40, 420]], c: "accent", w: 2.4}, {fn: "510-0.4*(55-x)^2", from: 40, to: 55, c: "accent", w: 2.4}], cap: "Curve, straight line, curve: no corners where they join."}],
              ["Middle stage: a straight line from (10, 60) to (40, 420)", "B1", ""],
              ["Last stage: a curve that levels off at (55, 510)", "B1", "Horizontal at the end, because the bus is at rest"]] },
          { v: "C", t: "A curve and its tangent", m: 5,
            q: "The figure shows the displacement–time graph of a particle moving along a straight line, for $0 \\le t \\le 8$. The curve has its highest point at $t = 4$. The straight line is the tangent to the curve at $t = 1$; it passes through (0, 1) and (3, 19). (a) State the value of $t$ when the particle is instantaneously at rest, giving a reason. (2) (b) Find the velocity of the particle when $t = 1$. (2) (c) State, with a reason, whether the velocity is positive or negative when $t = 6$. (1)",
            fig: {x: [0, 8.8], y: [0, 21], w: 460, h: 240, axes: {x: "t (s)", y: "s (m)", xt: [1, 3, 4, 8], yt: [1, 16, 19]}, items: [{fn: "8*x-x^2", from: 0, to: 8, c: "accent", w: 2.4}, {line: [[0, 1], [3.1, 19.6]], c: "accent2", w: 1.6}, {pt: [1, 7], label: "t = 1", pos: "se", i: false}]},
            steps: [
              ["(a) $t = 4$", "B1", ""],
              ["The gradient of the curve is zero there, and the gradient is the velocity", "B1", "Links gradient with velocity"],
              ["(b) $\\frac{19 - 1}{3 - 0}$", "M1", "Gradient of the tangent"],
              ["$= 6$ m s$^{-1}$", "A1", ""],
              ["(c) Negative: the curve is going down, so its gradient is negative", "B1", "The displacement itself is still positive"]],
            trap: "$s \\div t = 7 \\div 1 = 7$ is the average velocity over the first second, not the velocity at $t = 1$." }
        ] }
    ],
    practice: [
      [1, 4, "The figure shows the speed–time graph of a car moving along a straight road.", [], { parts: [
        [1, "Find the acceleration of the car during the first 6 seconds.", ["B1: 3 m s$^{-2}$"]],
        [3, "Find the total distance travelled by the car.", ["M1: a complete area, for example $\\frac{1}{2}(29 + 14) \\times 18$", "A1: a correct expression", "A1: 387 m"]]],
        arch: "m.speed-time", fig: {x: [0, 31.9], y: [0, 22.5], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [6, 20, 29], yt: [18]}, items: [{line: [[0, 0], [6, 18]], c: "accent", w: 2.4}, {line: [[6, 18], [20, 18]], c: "accent", w: 2.4}, {line: [[20, 18], [29, 0]], c: "accent", w: 2.4}]}}],
      [1, 4, "The figure shows the displacement–time graph for a person who walks from home to a letter box and back along a straight path.", [], { parts: [
        [2, "Find the velocity on the way out and the velocity on the way back.", ["B1: 1.5 m s$^{-1}$", "B1: $-2$ m s$^{-1}$ (or 2 m s$^{-1}$ towards home)"]],
        [2, "Find the average speed for the whole walk.", ["M1: $\\frac{90 + 90}{145}$", "A1: 1.24 m s$^{-1}$ (awrt)"]]],
        arch: "m.displacement-time", fig: {x: [0, 159.5], y: [0, 112.5], w: 480, h: 210, axes: {x: "t (s)", y: "s (m)", xt: [60, 100, 145], yt: [90]}, items: [{line: [[0, 0], [60, 90]], c: "accent", w: 2.4}, {line: [[60, 90], [100, 90]], c: "accent", w: 2.4}, {line: [[100, 90], [145, 0]], c: "accent", w: 2.4}]}}],
      [2, 8, "A train travels 11.7 km along a straight horizontal track between two stations in 8 minutes. It starts from rest and accelerates uniformly for $T$ seconds until its speed is 30 m s$^{-1}$. It moves at this speed, then decelerates uniformly for $2T$ seconds until it comes to rest at the second station.", [], { parts: [
        [2, "Sketch a speed–time graph for the journey.", ["B1: a trapezium from the origin to the time axis, the last side longer than the first", "B1: 30 marked on the speed axis, and $T$ and 480 on the time axis"], {msFig: {x: [0, 528.0], y: [0, 37.5], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [{v: 60, label: "T"}, {v: 360, label: "480 − 2T"}, 480], yt: [30]}, items: [{line: [[0, 0], [60, 30]], c: "accent", w: 2.4}, {line: [[60, 30], [360, 30]], c: "accent", w: 2.4}, {line: [[360, 30], [480, 0]], c: "accent", w: 2.4}], cap: "The last stage lasts twice as long as the first."}}],
        [4, "Show that $T = 60$.", ["M1: constant speed for $480 - 3T$", "M1: $\\frac{1}{2}(480 + 480 - 3T) \\times 30 = 11700$", "A1: correct equation, with the distance in metres and the time in seconds", "A1*: $960 - 3T = 780$, so $T = 60$"]],
        [2, "Find the acceleration and the deceleration of the train.", ["B1: $\\frac{30}{60} = 0.5$ m s$^{-2}$", "B1: $\\frac{30}{120} = 0.25$ m s$^{-2}$"]]],
        arch: "m.speed-time"}],
      [2, 5, "A drone rises vertically from rest. It accelerates at 2.4 m s$^{-2}$ until its speed is $V$ m s$^{-1}$, then immediately decelerates at 1.6 m s$^{-2}$ until it comes to rest. The whole motion takes 15 seconds. Find the value of $V$ and the height the drone rises.",
        ["M1: times $\\frac{V}{2.4}$ and $\\frac{V}{1.6}$", "M1: $\\frac{V}{2.4} + \\frac{V}{1.6} = 15$", "A1: $V = 14.4$", "M1: $\\frac{1}{2} \\times 15 \\times 14.4$", "A1: 108 m"], {arch: "m.speed-time"}],
      [2, 6, "The figure shows the velocity–time graph of a particle that moves along a straight line. The particle is at the point $O$ when $t = 0$.", [], { parts: [
        [3, "Find the displacement of the particle from $O$ when $t = 4$, when $t = 7$ and when $t = 10$.", ["B1: 12 m", "B1: $12 + \\frac{1}{2} \\times 3 \\times 3 = 16.5$ m", "B1: $16.5 - 4.5 = 12$ m"]],
        [3, "Sketch the displacement–time graph for $0 \\le t \\le 10$.", ["B1: a straight line from the origin to (4, 12)", "B1: then a curve with its highest point at (7, 16.5)", "B1: ending at (10, 12), with no corner at $t = 4$"], {msFig: {x: [0, 11], y: [0, 20.5], w: 460, h: 220, axes: {x: "t (s)", y: "s (m)", xt: [4, 7, 10], yt: [12, 16.5]}, items: [{line: [[0, 0], [4, 12]], c: "accent", w: 2.4}, {fn: "16.5-0.5*(x-7)^2", from: 4, to: 10, c: "accent", w: 2.4}], cap: "The highest point is where the velocity is zero."}}]],
        arch: "m.displacement-time", fig: {x: [0, 11.0], y: [-4.08, 4.5], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [4, 7, 10], yt: [3, -3]}, items: [{line: [[0, 3], [4, 3]], c: "accent", w: 2.4}, {line: [[4, 3], [10, -3]], c: "accent", w: 2.4}]}}],
      [3, 10, "Two runners, $A$ and $B$, run a 100 m race along a straight track. Both start from rest at the same time. $A$ accelerates uniformly for 4 seconds to a speed of 9 m s$^{-1}$ and then runs at this speed. $B$ accelerates uniformly for 5 seconds to a speed of 9.5 m s$^{-1}$ and then runs at this speed.", [], { parts: [
        [2, "Sketch, on the same axes, the speed–time graphs of the two runners.", ["B1: two graphs, each rising from the origin and then horizontal", "B1: $B$'s line is above $A$'s at the end, with 4, 5, 9 and 9.5 marked"], {msFig: {x: [0, 17], y: [0, 13], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [4, 5], yt: [{v: 9, label: "9"}, {v: 10.4, label: "9.5"}]}, items: [{line: [[0, 0], [4, 9]], c: "accent", w: 2.4}, {line: [[4, 9], [15, 9]], c: "accent", w: 2.4}, {line: [[0, 0], [5, 10.4]], c: "accent2", w: 2.4}, {line: [[5, 10.4], [15, 10.4]], c: "accent2", w: 2.4}, {text: [12, 8.2], t: "A", c: "accent", b: true, size: 12}, {text: [12, 11.4], t: "B", c: "accent2", b: true, size: 12}], cap: "$A$ is ahead early on; $B$ has the greater top speed (the gap is drawn too large)."}}],
        [4, "Find the time when $B$ draws level with $A$ during the race.", ["M1: distance of one runner at time $t$: $18 + 9(t - 4)$ or $23.75 + 9.5(t - 5)$", "A1: both correct", "M1: sets them equal", "A1: $t = 11.5$ s"]],
        [4, "Find how far $A$ is from the finishing line when $B$ finishes.", ["M1: $23.75 + 9.5(t - 5) = 100$", "A1: $t = 13.03$ (awrt)", "M1: $100 - [18 + 9(13.026\\ldots - 4)]$", "A1: 0.76 m (awrt 0.76)"]]],
        arch: "m.speed-time"}],
      [3, 7, "A car starts from rest and accelerates at 2 m s$^{-2}$ until its speed is $V$ m s$^{-1}$. It moves at this speed, then decelerates at 4 m s$^{-2}$ until it comes to rest. The car travels 650 m along a straight road in 40 seconds.", [], { parts: [
        [4, "Show that $3V^2 - 320V + 5200 = 0$.", ["M1: times $\\frac{V}{2}$ and $\\frac{V}{4}$ for the first and last stages", "M1: $\\frac{1}{2}V\\left(40 + 40 - \\frac{3V}{4}\\right) = 650$", "A1: correct equation", "A1*: $40V - \\frac{3V^2}{8} = 650$, then × 8 to the given equation"]],
        [3, "Find the value of $V$, explaining why the other root is not possible.", ["M1: solves the quadratic", "A1: $V = 20$ or $V = \\frac{260}{3}$", "A1: $V = 20$, because $V = \\frac{260}{3}$ needs $\\frac{3V}{4} = 65$ s to speed up and slow down, more than 40 s"]]],
        arch: "m.speed-time"}]
    ]
  };

  /* ================= M7.3 Constant acceleration ================= */
  L["M7.3"] = {
    archetypes: [
      { id: "m.suvat",
        rules: [
          "Say which direction is positive. List $s, u, v, a, t$, then pick the equation without the letter you neither know nor want.",
          "Vertical motion: the acceleration is 9.8 downwards all the way, up and down. One equation covers the whole flight, with $s$ negative for a point below the start.",
          "The method mark is for a complete equation with every value substituted: write it before you use the calculator.",
          "Two objects: one clock and one origin. Write each position, then set them equal or subtract for the gap.",
          "With $g = 9.8$ give 2 or 3 significant figures; reject a negative time and say so."],
        traps: [
          {text: "Mixing signs: $u$ upwards positive but $a = +9.8$."},
          {text: "Using $v = 0$ at the ground. The object hits the ground with a speed; $v = 0$ is at the highest point."},
          {text: "Using the same $t$ for two objects that start at different times."},
          {text: "Splitting a flight at the top and forgetting to add the two times."}],
        variations: [
          { v: "A", t: "Three points on a road", m: 7,
            q: "A car moves along a straight horizontal road with constant acceleration $a$ m s$^{-2}$. It passes points $A$, $B$ and $C$ in that order. $AB = 60$ m, $BC = 94$ m, and the car takes 3 seconds from $A$ to $B$ and 4 seconds from $B$ to $C$. Find (a) the value of $a$, (5) (b) the speed of the car at $C$. (2)",
            steps: [
              ["(a) $A$ to $B$: $60 = 3u + \\frac{9}{2}a$", "M1 A1", "$u$ is the speed at $A$"],
              ["$A$ to $C$: $154 = 7u + \\frac{49}{2}a$", "M1 A1", "Both equations start at $A$, so $u$ is the same"],
              ["Solve: $a = 1$ (and $u = 18.5$)", "A1", ""],
              ["(b) $v = 18.5 + 1 \\times 7$", "M1", "$v = u + at$ from $A$"],
              ["$= 25.5$ m s$^{-1}$", "A1", ""]],
            methods: [
              {name: "Two equations from A", when: "Always works", lines: [["$60 = 3u + 4.5a$", "M1 A1"], ["$154 = 7u + 24.5a$", "M1 A1"]], rec: true, slip: "Using the speed at $A$ for the stage $B$ to $C$"},
              {name: "Average speeds", when: "Quick with constant acceleration: the average speed is the speed at the middle TIME", lines: [["Speed 20 at $t = 1.5$ and 23.5 at $t = 5$", "M1 A1"], ["$a = \\frac{23.5 - 20}{3.5} = 1$", "M1 A1 A1"]]}] },
          { v: "B", t: "Thrown up from a height", m: 8,
            q: "A ball is thrown vertically upwards with speed 7 m s$^{-1}$ from a window 21 m above horizontal ground. It is modelled as a particle moving freely under gravity. Find (a) the greatest height of the ball above the ground, (3) (b) the speed of the ball as it hits the ground, (2) (c) the time from when the ball is thrown until it hits the ground. (3)",
            steps: [
              ["(a) $0 = 7^2 - 2 \\times 9.8s$", "M1", "$v = 0$ at the top"],
              ["$s = 2.5$", "A1", ""],
              ["$21 + 2.5 = 23.5$ m", "A1", "Accept 24"],
              ["(b) $v^2 = 7^2 + 2 \\times (-9.8) \\times (-21)$", "M1", "Whole flight, up positive, $s = -21$"],
              ["Speed 21 m s$^{-1}$", "A1", "21 or 21.5; positive, because it is a speed"],
              ["(c) $-21.46\\ldots = 7 - 9.8t$", "M1 A1", "Or $-21 = 7t - 4.9t^2$; $v$ is negative going down"],
              ["$t = 2.9$ s", "A1", "2.9 or 2.90"]] },
          { v: "C", t: "Time above a height", m: 5,
            q: "A firework is fired vertically upwards from the ground with speed 35 m s$^{-1}$. It is modelled as a particle moving freely under gravity. Find the total time for which the firework is more than 40 m above the ground.",
            steps: [
              ["$40 = 35t - 4.9t^2$", "M1 A1", "The two times at a height of 40 m"],
              ["$4.9t^2 - 35t + 40 = 0$, so $t = \\frac{35 \\pm \\sqrt{35^2 - 4 \\times 4.9 \\times 40}}{9.8}$", "dM1", "Solves their quadratic"],
              ["$t = 1.428\\ldots$ and $t = 5.714\\ldots$", "A1", "Both"],
              ["$5.714\\ldots - 1.428\\ldots = 4.3$ s", "A1", "4.3 or 4.29"]],
            methods: [
              {name: "Use the speed at 40 m", when: "Avoids the quadratic", lines: [["$v^2 = 35^2 - 2 \\times 9.8 \\times 40$, so $v = \\pm 21$", "M1 A1"], ["$-21 = 21 - 9.8t$", "dM1 A1"], ["$t = 4.3$ s", "A1"]], rec: true}] },
          { v: "D", t: "Two balls that meet, one second apart", m: 6,
            q: "At time $t = 0$ a ball $A$ is dropped from rest from the top of a tower 50 m high. One second later a ball $B$ is thrown vertically upwards from the foot of the tower with speed 25 m s$^{-1}$. The balls move freely under gravity along the same vertical line. Find the height above the ground at which they meet.",
            steps: [
              ["$A$ has fallen $4.9t^2$", "B1", "Time measured from when $A$ is dropped"],
              ["$B$ has risen $25(t - 1) - 4.9(t - 1)^2$", "M1 A1", "$B$ has moved for $t - 1$ seconds"],
              ["$4.9t^2 + 25(t - 1) - 4.9(t - 1)^2 = 50$", "M1", "The two distances add to the height of the tower"],
              ["$34.8t = 79.9$, so $t = 2.295\\ldots$", "A1", "The $t^2$ terms cancel"],
              ["Height $= 50 - 4.9 \\times 2.295\\ldots^2 = 24$ m", "A1", "24 or 24.2"]],
            trap: "Using $t$ for both balls gives $25t = 50$, the answer to a different question." },
          { v: "E", t: "Catching up, and the greatest gap", m: 6,
            q: "A cyclist moves along a straight road at a constant speed of 6 m s$^{-1}$. As she passes a bus stop, a bus starts from rest there and moves in the same direction with constant acceleration 1.2 m s$^{-2}$. (a) Find the time the bus takes to catch the cyclist. (3) (b) Find the greatest distance between the cyclist and the bus before it catches her. (3)",
            steps: [
              ["(a) $6t = \\frac{1}{2} \\times 1.2t^2$", "M1 A1", "Same distance from the bus stop"],
              ["$t = 10$ s", "A1", "$t = 0$ is the start"],
              ["(b) The gap grows until the speeds are equal: $1.2t = 6$", "M1", "Or differentiate the gap $6t - 0.6t^2$"],
              ["$t = 5$: gap $= 6 \\times 5 - 0.6 \\times 5^2$", "M1", ""],
              ["$= 15$ m", "A1", ""]] }
        ] },
      { id: "m.suvat-vector",
        rules: [
          "$\\mathbf{v} = \\mathbf{u} + \\mathbf{a}t$ and $\\mathbf{r} = \\mathbf{r}_0 + \\mathbf{u}t + \\frac{1}{2}\\mathbf{a}t^2$. Do not forget $\\mathbf{r}_0$ when the particle does not start at $O$.",
          "Do not put vectors into $v^2 = u^2 + 2as$: find $t$ first, or use the formula on one component at a time.",
          "Use one component to find $t$, then put this $t$ into the other component.",
          "Moving parallel to $\\mathbf{j}$: the $\\mathbf{i}$-component of $\\mathbf{v}$ is zero. Moving in the direction of $\\mathbf{i} + \\mathbf{j}$: the components are equal AND positive.",
          "Speed, distance and bearing come last: find the vector first, then use Pythagoras or $\\tan^{-1}$."],
        traps: [
          {text: "Using the position vector to decide the direction of motion."},
          {text: "Taking the displacement as the position at time $t$ when the start is not $O$."},
          {text: "Two particles meet only if BOTH components agree at the same time. One is not enough."}],
        variations: [
          { v: "A", t: "Find the acceleration, then the displacement", m: 6,
            q: "A particle $P$ moves with constant acceleration. At time $t = 0$ its velocity is $(-\\mathbf{i} + 5\\mathbf{j})$ m s$^{-1}$ and at $t = 4$ seconds its velocity is $(7\\mathbf{i} - \\mathbf{j})$ m s$^{-1}$. Find (a) the magnitude of the acceleration of $P$, (4) (b) the displacement of $P$ during these 4 seconds. (2)",
            steps: [
              ["(a) $\\mathbf{a} = \\frac{(7\\mathbf{i} - \\mathbf{j}) - (-\\mathbf{i} + 5\\mathbf{j})}{4}$", "M1", "Change in velocity over time"],
              ["$= 2\\mathbf{i} - 1.5\\mathbf{j}$", "A1", ""],
              ["$\\sqrt{2^2 + 1.5^2}$", "M1", ""],
              ["$= 2.5$ m s$^{-2}$", "A1", ""],
              ["(b) $\\frac{1}{2}(\\mathbf{u} + \\mathbf{v})t = \\frac{1}{2}(6\\mathbf{i} + 4\\mathbf{j}) \\times 4$", "M1", "Or $\\mathbf{u}t + \\frac{1}{2}\\mathbf{a}t^2$"],
              ["$= (12\\mathbf{i} + 8\\mathbf{j})$ m", "A1", ""]] },
          { v: "B", t: "Moving due north: a time, then a position", m: 7,
            q: "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] At time $t = 0$ a particle $P$ is at the point with position vector $(\\mathbf{i} + 3\\mathbf{j})$ m, moving with velocity $(6\\mathbf{i} - 4\\mathbf{j})$ m s$^{-1}$. It has constant acceleration $(-1.5\\mathbf{i} + 2\\mathbf{j})$ m s$^{-2}$. (a) Find the time when $P$ is moving due north. (3) (b) Find the position vector of $P$ at this time. (3) (c) State the speed of $P$ at this time. (1)",
            steps: [
              ["(a) $\\mathbf{v} = (6 - 1.5t)\\mathbf{i} + (-4 + 2t)\\mathbf{j}$", "M1", "$\\mathbf{v} = \\mathbf{u} + \\mathbf{a}t$"],
              ["Due north: $6 - 1.5t = 0$", "M1", "$\\mathbf{i}$-component zero"],
              ["$t = 4$ s", "A1", "Check: the $\\mathbf{j}$-component is $+4$, so north and not south"],
              ["(b) $\\mathbf{r} = (\\mathbf{i} + 3\\mathbf{j}) + 4(6\\mathbf{i} - 4\\mathbf{j}) + 8(-1.5\\mathbf{i} + 2\\mathbf{j})$", "M1 A1", "Includes the starting position"],
              ["$= (13\\mathbf{i} + 3\\mathbf{j})$ m", "A1", ""],
              ["(c) 4 m s$^{-1}$", "B1", ""]] },
          { v: "C", t: "Show that two particles collide", m: 7,
            q: "At time $t = 0$ a particle $P$ leaves the origin $O$ with velocity $(2\\mathbf{i} + 6\\mathbf{j})$ m s$^{-1}$ and moves with constant acceleration $(2\\mathbf{i} - 2\\mathbf{j})$ m s$^{-2}$. At the same time a particle $Q$ leaves the point with position vector $(24\\mathbf{i} - 3\\mathbf{j})$ m and moves with constant velocity $(-3\\mathbf{i} + 4\\mathbf{j})$ m s$^{-1}$. Show that $P$ and $Q$ collide, and find the position vector of the point where they collide.",
            steps: [
              ["$P$: $\\mathbf{r} = (2t + t^2)\\mathbf{i} + (6t - t^2)\\mathbf{j}$", "M1 A1", "$\\mathbf{u}t + \\frac{1}{2}\\mathbf{a}t^2$"],
              ["$Q$: $\\mathbf{r} = (24 - 3t)\\mathbf{i} + (-3 + 4t)\\mathbf{j}$", "B1", ""],
              ["$\\mathbf{i}$: $2t + t^2 = 24 - 3t$, so $t^2 + 5t - 24 = 0$", "M1", "One component set equal"],
              ["$(t + 8)(t - 3) = 0$, so $t = 3$", "A1", "$t = -8$ is before the start"],
              ["$\\mathbf{j}$ at $t = 3$: $P$ has $18 - 9 = 9$ and $Q$ has $-3 + 12 = 9$, equal, so they collide", "M1", "The other component must be checked"],
              ["At $(15\\mathbf{i} + 9\\mathbf{j})$ m", "A1", ""]],
            trap: "Equal $\\mathbf{i}$-components alone only show that one particle is directly north or south of the other." },
          { v: "D", t: "Column vectors", m: 6,
            q: "A particle moves in a plane with constant acceleration. At time $t = 0$ it is at the point $A$ with velocity $\\begin{pmatrix} 5 \\\\ -2 \\end{pmatrix}$ m s$^{-1}$. When $t = 2$ seconds it is at the point $B$, where $\\overrightarrow{AB} = \\begin{pmatrix} 4 \\\\ 6 \\end{pmatrix}$ m. (a) Find the acceleration of the particle. (3) (b) Find the speed of the particle when $t = 4$. (3)",
            steps: [
              ["(a) $\\begin{pmatrix} 4 \\\\ 6 \\end{pmatrix} = 2\\begin{pmatrix} 5 \\\\ -2 \\end{pmatrix} + \\frac{1}{2}\\mathbf{a} \\times 2^2$", "M1 A1", ""],
              ["$\\mathbf{a} = \\begin{pmatrix} -3 \\\\ 5 \\end{pmatrix}$ m s$^{-2}$", "A1", ""],
              ["(b) $\\mathbf{v} = \\begin{pmatrix} 5 \\\\ -2 \\end{pmatrix} + 4\\begin{pmatrix} -3 \\\\ 5 \\end{pmatrix} = \\begin{pmatrix} -7 \\\\ 18 \\end{pmatrix}$", "M1", ""],
              ["$\\sqrt{7^2 + 18^2}$", "M1", ""],
              ["$= 19.3$ m s$^{-1}$", "A1", "awrt 19.3, or $\\sqrt{373}$"]] }
        ] },
      { id: "m.suvat-derive", title: "Derive a constant acceleration formula", match: "derive|derivation",
        rules: [
          "State where you start: the velocity–time graph, or $\\frac{\\mathrm{d}v}{\\mathrm{d}t} = a$ with $a$ constant.",
          "From the graph: gradient $= \\frac{v - u}{t}$ gives $v = u + at$, and the area gives the displacement.",
          "From calculus: integrate, and find each constant from $t = 0$. Without the constants the proof is not complete.",
          "You may not start from the formula you are asked to prove, or from one you have not derived."],
        traps: [
          {text: "Writing \"$+\\,c$\" but never saying why $c = u$: put $t = 0$, $v = u$."},
          {text: "Quoting $s = ut + \\frac{1}{2}at^2$ to prove $s = \\frac{1}{2}(u + v)t$ when neither has been derived."}],
        variations: [
          { v: "A", t: "From the velocity–time graph", m: 5,
            q: "The figure shows the velocity–time graph of a particle that moves in a straight line with constant acceleration $a$. Its velocity increases from $u$ to $v$ in time $t$, and its displacement in this time is $s$. Use the graph to show that (a) $v = u + at$, (2) (b) $s = ut + \\frac{1}{2}at^2$. (3)",
            fig: {x: [0, 10], y: [0, 10], w: 440, h: 220, axes: {x: "time", y: "velocity", xt: [{v: 8, label: "t"}], yt: [{v: 3, label: "u"}, {v: 8, label: "v"}]}, items: [{line: [[0, 3], [8, 8]], c: "accent", w: 2.4}, {line: [[8, 0], [8, 8]], c: "muted", dash: true}, {line: [[0, 3], [8, 3]], c: "muted", dash: true}]},
            steps: [
              ["(a) The acceleration is the gradient: $a = \\frac{v - u}{t}$", "M1", "States that gradient = acceleration"],
              ["$at = v - u$, so $v = u + at$", "A1*", ""],
              ["(b) $s$ is the area: rectangle $ut$ plus triangle $\\frac{1}{2}t(v - u)$", "M1 A1", "Or the trapezium $\\frac{1}{2}(u + v)t$"],
              ["$v - u = at$, so $s = ut + \\frac{1}{2}at^2$", "A1*", "Uses part (a)"]] },
          { v: "B", t: "Remove the time", m: 3,
            q: "A particle moves in a straight line with constant acceleration $a$. Its velocity changes from $u$ to $v$ while its displacement is $s$. Given that $v = u + at$ and $s = \\frac{1}{2}(u + v)t$, show that $v^2 = u^2 + 2as$.",
            steps: [
              ["$t = \\frac{v - u}{a}$", "M1", "Makes $t$ the subject"],
              ["$s = \\frac{1}{2}(u + v) \\times \\frac{v - u}{a}$, so $2as = (v + u)(v - u)$", "M1", "Substitutes to remove $t$"],
              ["$2as = v^2 - u^2$, so $v^2 = u^2 + 2as$", "A1*", "No slips"]] },
          { v: "C", t: "By integration", m: 5,
            q: "A particle moves in a straight line with constant acceleration $a$. At time $t = 0$ it is at the origin and its velocity is $u$. At time $t$ its velocity is $v$ and its displacement from the origin is $s$. Use calculus to show that $s = ut + \\frac{1}{2}at^2$.",
            steps: [
              ["$\\frac{\\mathrm{d}v}{\\mathrm{d}t} = a$, so $v = \\int a\\,\\mathrm{d}t = at + c$", "M1", "$a$ is constant"],
              ["$t = 0$, $v = u$ gives $c = u$, so $v = u + at$", "A1", "The constant must be explained"],
              ["$s = \\int (u + at)\\,\\mathrm{d}t$", "M1", "$v = \\frac{\\mathrm{d}s}{\\mathrm{d}t}$"],
              ["$= ut + \\frac{1}{2}at^2 + d$", "A1", ""],
              ["$t = 0$, $s = 0$ gives $d = 0$, so $s = ut + \\frac{1}{2}at^2$", "A1*", ""]] },
          { v: "D", t: "Use a formula in a proof", m: 4,
            q: "A particle moves in a straight line with constant acceleration $a$ and starts with velocity $u$, where $u$ and $a$ are positive. (a) Show that the distance it travels in the third second of its motion is $u + \\frac{5a}{2}$. (3) (b) Write down the distance it travels in the fourth second. (1)",
            steps: [
              ["(a) After 3 s: $3u + \\frac{9a}{2}$; after 2 s: $2u + 2a$", "M1 A1", "The third second runs from $t = 2$ to $t = 3$"],
              ["Subtract: $u + \\frac{5a}{2}$", "A1*", ""],
              ["(b) $u + \\frac{7a}{2}$", "B1", "Each second is $a$ more than the one before"]] }
        ] }
    ],
    practice: [
      [1, 4, "A plane starts from rest and moves along a straight horizontal runway with constant acceleration. It takes off when its speed is 70 m s$^{-1}$, after moving 1400 m.", [], { parts: [
        [2, "Find the acceleration of the plane.", ["M1: $70^2 = 0 + 2a \\times 1400$", "A1: 1.75 m s$^{-2}$"]],
        [2, "Find the time the plane takes to reach its take-off speed.", ["M1: $1400 = \\frac{1}{2}(0 + 70)t$", "A1: 40 s"]]],
        arch: "m.suvat"}],
      [1, 4, "A particle has initial velocity $(4\\mathbf{i} - 3\\mathbf{j})$ m s$^{-1}$ and constant acceleration $(-2\\mathbf{i} + 3\\mathbf{j})$ m s$^{-2}$. Find its speed after 2.5 seconds.",
        ["M1: $\\mathbf{v} = (4\\mathbf{i} - 3\\mathbf{j}) + 2.5(-2\\mathbf{i} + 3\\mathbf{j})$", "A1: $-\\mathbf{i} + 4.5\\mathbf{j}$", "M1: $\\sqrt{1^2 + 4.5^2}$", "A1: 4.61 m s$^{-1}$ (awrt 4.6)"], {arch: "m.suvat-vector"}],
      [2, 7, "A stone is thrown vertically downwards with speed 3 m s$^{-1}$ from a bridge 22 m above a river. It is modelled as a particle moving freely under gravity.", [], { parts: [
        [3, "Find the time the stone takes to reach the river.", ["M1: $22 = 3t + 4.9t^2$", "dM1: solves the quadratic", "A1: 1.8 s (1.8 or 1.83)"]],
        [2, "Find the speed of the stone as it reaches the river.", ["M1: $v^2 = 3^2 + 2 \\times 9.8 \\times 22$", "A1: 21 m s$^{-1}$ (21 or 21.0)"]],
        [2, "A second stone is thrown vertically upwards from the bridge with speed 3 m s$^{-1}$. Explain why it reaches the river with the same speed as the first stone.", ["M1: it returns to the level of the bridge moving downwards with speed 3 m s$^{-1}$, or $u^2$ is the same in $v^2 = u^2 + 2as$", "A1: so from there its motion is the same as that of the first stone"]]],
        arch: "m.suvat"}],
      [2, 5, "A particle moves in a straight line with constant acceleration $a$. In time $t$ its displacement is $s$ and its velocity changes from $u$ to $v$.", [], { parts: [
        [3, "Starting from $v = u + at$ and $s = \\frac{1}{2}(u + v)t$, show that $s = vt - \\frac{1}{2}at^2$.", ["M1: $u = v - at$", "M1: $s = \\frac{1}{2}(v - at + v)t$", "A1*: $s = vt - \\frac{1}{2}at^2$"]],
        [2, "A tram slows down with constant deceleration 1.2 m s$^{-2}$ until it stops. Find the distance it moves in the last 5 seconds.", ["M1: $s = 0 \\times 5 - \\frac{1}{2} \\times (-1.2) \\times 5^2$", "A1: 15 m"]]],
        arch: "m.suvat-derive"}],
      [2, 6, "At time $t = 0$ a particle $P$ is at the point with position vector $(2\\mathbf{i} - \\mathbf{j})$ m, moving with velocity $(-3\\mathbf{i} + 7\\mathbf{j})$ m s$^{-1}$. It moves with constant acceleration $(1.5\\mathbf{i} - 0.5\\mathbf{j})$ m s$^{-2}$.", [], { parts: [
        [4, "Find the speed of $P$ when it is moving in the direction of the vector $\\mathbf{i} + \\mathbf{j}$.", ["M1: $\\mathbf{v} = (-3 + 1.5t)\\mathbf{i} + (7 - 0.5t)\\mathbf{j}$", "M1: $-3 + 1.5t = 7 - 0.5t$", "A1: $t = 5$, so $\\mathbf{v} = 4.5\\mathbf{i} + 4.5\\mathbf{j}$", "A1: 6.36 m s$^{-1}$ (awrt 6.4), or $\\frac{9\\sqrt{2}}{2}$"]],
        [2, "Find the position vector of $P$ at this time.", ["M1: $(2\\mathbf{i} - \\mathbf{j}) + 5(-3\\mathbf{i} + 7\\mathbf{j}) + 12.5(1.5\\mathbf{i} - 0.5\\mathbf{j})$", "A1: $(5.75\\mathbf{i} + 27.75\\mathbf{j})$ m"]]],
        arch: "m.suvat-vector"}],
      [3, 8, "A rocket starts from rest on the ground and moves vertically upwards with constant acceleration 6 m s$^{-2}$ for 10 seconds. The engine then stops, and the rocket moves freely under gravity until it hits the ground.", [], { parts: [
        [4, "Find the greatest height of the rocket above the ground.", ["M1: at 10 s the speed is 60 m s$^{-1}$ and the height is $\\frac{1}{2} \\times 6 \\times 10^2$", "A1: 300 m", "M1: $0 = 60^2 - 2 \\times 9.8h$", "A1: $300 + 183.6\\ldots = 484$ m (480 or 484)"]],
        [4, "Find the total time from when the rocket starts to move until it hits the ground.", ["M1: $-300 = 60t - 4.9t^2$", "A1: correct equation", "dM1: solves, or uses the greatest height, to get $t = 16.05\\ldots$", "A1: 26 s (26 or 26.1)"]]],
        arch: "m.suvat"}],
      [3, 9, "A car is moving at 27 m s$^{-1}$ along a straight road. A lorry is 40 m in front of the car, moving in the same direction at a constant speed of 15 m s$^{-1}$. At time $t = 0$ the driver of the car brakes, and the car decelerates at a constant 2 m s$^{-2}$. The vehicles are modelled as particles.", [], { parts: [
        [3, "Show that, while the car is braking, the distance between the vehicles is $(t^2 - 12t + 40)$ m.", ["B1: the lorry moves $15t$", "M1: the car moves $27t - t^2$", "A1*: $40 + 15t - (27t - t^2) = t^2 - 12t + 40$"]],
        [3, "Hence show that the car does not hit the lorry, and find the least distance between them.", ["M1: $(t - 6)^2 + 4$, or differentiates", "A1: always positive, so they do not collide", "A1: 4 m"]],
        [3, "In fact the driver takes 0.5 seconds to react before she brakes. Use the model to determine whether the car hits the lorry.", ["M1: in 0.5 s the gap falls by $(27 - 15) \\times 0.5 = 6$ m", "M1: the gap is now $34 + 15t - (27t - t^2) = (t - 6)^2 - 2$", "A1: this is zero or less for some $t$, so the car hits the lorry"]]],
        arch: "m.suvat"}],
      [3, 8, "A particle $P$ moves with constant acceleration $(2\\mathbf{i} + q\\mathbf{j})$ m s$^{-2}$. At time $t = 0$ it is at the point with position vector $(3\\mathbf{i} - 2\\mathbf{j})$ m, moving with velocity $(p\\mathbf{i} + 2\\mathbf{j})$ m s$^{-1}$. When $t = 4$ its position vector is $(15\\mathbf{i} - 10\\mathbf{j})$ m.", [], { parts: [
        [4, "Find the value of $p$ and the value of $q$.", ["M1: $\\mathbf{i}$: $15 = 3 + 4p + 16$", "A1: $p = -1$", "M1: $\\mathbf{j}$: $-10 = -2 + 8 + 8q$", "A1: $q = -2$"]],
        [4, "Find the time when the direction of motion of $P$ is perpendicular to its direction of motion at $t = 0$.", ["M1: $\\mathbf{v} = (-1 + 2t)\\mathbf{i} + (2 - 2t)\\mathbf{j}$", "M1: perpendicular to $-\\mathbf{i} + 2\\mathbf{j}$: $\\frac{2 - 2t}{-1 + 2t} = \\frac{1}{2}$, or scalar product zero", "A1: $-(-1 + 2t) + 2(2 - 2t) = 0$ (oe)", "A1: $t = \\frac{5}{6}$ s (accept 0.83)"]]],
        arch: "m.suvat-vector"}]
    ]
  };

  /* ================= M7.4 Calculus in kinematics ================= */
  L["M7.4"] = {
    archetypes: [
      { id: "m.calculus-1d",
        rules: [
          "Acceleration depends on $t$, so use calculus, not suvat: differentiate $s \\to v \\to a$, integrate $a \\to v \\to s$.",
          "Every indefinite integral needs $+\\,c$, found from a given time and value. \"From rest at $O$\" gives two of them.",
          "At rest: solve $v = 0$. Greatest or least velocity: solve $a = 0$.",
          "Total distance: find the times when $v = 0$ inside the interval, integrate each piece separately, then add the sizes.",
          "If the question says you must show all stages of your working, the integrated expression and the substituted limits must be on the page."],
        traps: [
          {text: "One integral straight across a turning point: that gives a displacement."},
          {text: "Assuming that $v = 0$ always means a change of direction. The sign of $v$ must change too."},
          {text: "Using $s = ut + \\frac{1}{2}at^2$ when $a$ contains $t$: M0."},
          {text: "Working in degrees when $v$ contains $\\sin$ or $\\cos$: calculus needs radians."}],
        variations: [
          { v: "A", t: "At rest twice, then the total distance", m: 9,
            q: "A particle $P$ moves along a straight line. At time $t$ seconds, $t \\ge 0$, its velocity is $v = 3t^2 - 21t + 30$ m s$^{-1}$. (a) Find the values of $t$ when $P$ is instantaneously at rest. (2) (b) Find the acceleration of $P$ at the later of these times. (2) (c) Find the total distance travelled by $P$ in the interval $0 \\le t \\le 5$. (5)",
            steps: [
              ["(a) $3(t - 2)(t - 5) = 0$", "M1", "Sets $v = 0$ and solves"],
              ["$t = 2$ and $t = 5$", "A1", ""],
              ["(b) $a = 6t - 21$", "M1", "Differentiates"],
              ["$t = 5$: $a = 9$ m s$^{-2}$", "A1", ""],
              ["(c) $s = t^3 - \\frac{21}{2}t^2 + 30t$", "M1 A1", "Integrates", {x: [0, 5.8], y: [-10, 36], w: 460, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [2, 5], yt: [30]}, items: [{shade: {fn: "3*x^2-21*x+30", from: 0, to: 2}, c: "accent", alpha: 0.2}, {shade: {fn: "3*x^2-21*x+30", from: 2, to: 5}, c: "accent2", alpha: 0.25}, {fn: "3*x^2-21*x+30", from: 0, to: 5.2, c: "accent", w: 2.4}, {text: [0.55, 8], t: "26", c: "accent", b: true, size: 12}, {text: [3.5, -3.6], t: "13.5", c: "accent2", b: true, size: 12}], cap: "$P$ turns round at $t = 2$, so the two areas are added."}],
              ["$0$ to $2$: $8 - 42 + 60 = 26$ m", "M1", "Splits at $t = 2$"],
              ["$2$ to $5$: $12.5 - 26 = -13.5$ m", "A1", "$s = 12.5$ when $t = 5$"],
              ["$26 + 13.5 = 39.5$ m", "A1", ""]],
            trap: "12.5 m is only the displacement after 5 seconds." },
          { v: "B", t: "From an acceleration: greatest speed and return", m: 8,
            q: "A particle starts from rest at a point $O$ and moves along a straight line. At time $t$ seconds, $t \\ge 0$, its acceleration is $(8 - 2t)$ m s$^{-2}$. (a) Find the greatest velocity of the particle. (4) (b) Find the value of $t$, $t > 0$, when the particle returns to $O$. (4)",
            steps: [
              ["(a) $v = 8t - t^2 + c$, and $v = 0$ at $t = 0$ gives $c = 0$", "M1 A1", "The constant must be considered"],
              ["Greatest when $8 - 2t = 0$, $t = 4$", "M1", "$a = 0$"],
              ["$v = 32 - 16 = 16$ m s$^{-1}$", "A1", ""],
              ["(b) $s = 4t^2 - \\frac{t^3}{3}$", "M1 A1ft", "Integrates their $v$; the constant is 0 at $O$"],
              ["$t^2\\left(4 - \\frac{t}{3}\\right) = 0$", "M1", "$s = 0$, not $v = 0$"],
              ["$t = 12$", "A1", ""]] },
          { v: "C", t: "Square roots, exact, no calculator", m: 7,
            q: "In this question you must show all stages of your working. Solutions relying entirely on calculator technology are not acceptable. A particle moves along a straight line. At time $t$ seconds, $0 \\le t \\le 36$, its velocity is $v = 6\\sqrt{t} - t$ m s$^{-1}$. (a) Find the greatest velocity of the particle. (4) (b) Find the exact distance travelled by the particle between $t = 1$ and $t = 4$. (3)",
            steps: [
              ["(a) $\\frac{\\mathrm{d}v}{\\mathrm{d}t} = 3t^{-\\frac{1}{2}} - 1$", "M1 A1", "Differentiates $6t^{\\frac{1}{2}}$"],
              ["$3t^{-\\frac{1}{2}} = 1$, so $\\sqrt{t} = 3$ and $t = 9$", "M1", "Solves $a = 0$"],
              ["$v = 18 - 9 = 9$ m s$^{-1}$", "A1", ""],
              ["(b) $\\int_1^4 \\left(6t^{\\frac{1}{2}} - t\\right)\\mathrm{d}t = \\left[4t^{\\frac{3}{2}} - \\frac{t^2}{2}\\right]_1^4$", "M1 A1", "$v > 0$ here, so distance = displacement"],
              ["$(32 - 8) - \\left(4 - \\frac{1}{2}\\right) = \\frac{41}{2}$ m", "A1", "20.5 with the limits seen"]] },
          { v: "D", t: "A trigonometric velocity", m: 8,
            q: "A small bead moves along a straight wire. It is at the point $O$ at time $t = 0$. At time $t$ seconds, $0 \\le t \\le \\pi$, its velocity is $v = 4\\sin 2t$ m s$^{-1}$. (a) Find the acceleration of the bead when $t = \\frac{\\pi}{3}$. (2) (b) Find an expression for the displacement of the bead from $O$ at time $t$. (3) (c) Find the total distance travelled by the bead for $0 \\le t \\le \\pi$. (3)",
            steps: [
              ["(a) $a = 8\\cos 2t$", "M1", "Chain rule"],
              ["$8\\cos\\frac{2\\pi}{3} = -4$ m s$^{-2}$", "A1", "Radians"],
              ["(b) $s = -2\\cos 2t + c$", "M1 A1", ""],
              ["$t = 0$, $s = 0$: $c = 2$, so $s = 2 - 2\\cos 2t$", "A1", "$c$ is NOT 0 here"],
              ["(c) $v = 0$ inside the interval at $t = \\frac{\\pi}{2}$", "M1", "The bead turns round"],
              ["$s = 4$ when $t = \\frac{\\pi}{2}$ and $s = 0$ when $t = \\pi$", "A1", ""],
              ["$4 + 4 = 8$ m", "A1", "The displacement is 0"]] },
          { v: "E", t: "An exponential velocity", m: 8,
            q: "A stone sinks from rest in deep oil. At time $t$ seconds, $t \\ge 0$, its velocity is modelled by $v = 12 - 12e^{-\\frac{t}{4}}$ m s$^{-1}$. (a) State the value that $v$ approaches as $t$ becomes large. (1) (b) Find the exact value of $t$ when the acceleration of the stone is 1 m s$^{-2}$. (4) (c) Find the exact distance the stone moves in the first 4 seconds. (3)",
            steps: [
              ["(a) 12", "B1", "$e^{-\\frac{t}{4}} \\to 0$"],
              ["(b) $a = 3e^{-\\frac{t}{4}}$", "M1 A1", "$-12 \\times -\\frac{1}{4}$"],
              ["$e^{-\\frac{t}{4}} = \\frac{1}{3}$, so $-\\frac{t}{4} = \\ln\\frac{1}{3}$", "M1", "Takes logs"],
              ["$t = 4\\ln 3$", "A1", "Accept $\\ln 81$"],
              ["(c) $\\int_0^4 \\left(12 - 12e^{-\\frac{t}{4}}\\right)\\mathrm{d}t = \\left[12t + 48e^{-\\frac{t}{4}}\\right]_0^4$", "M1 A1", ""],
              ["$48 + 48e^{-1} - 48 = \\frac{48}{e}$ m", "A1", "17.7 m as a check only; exact is asked for"]] }
        ] },
      { id: "m.calculus-vector",
        rules: [
          "Differentiate or integrate the $\\mathbf{i}$ and $\\mathbf{j}$ components separately. The answer is a vector and must keep its $\\mathbf{i}$ and $\\mathbf{j}$.",
          "The constant of integration is a VECTOR, $\\mathbf{c} = c_1\\mathbf{i} + c_2\\mathbf{j}$, found from a given position or velocity.",
          "Speed is $|\\mathbf{v}|$; distance from $O$ is $|\\mathbf{r}|$; force is $\\mathbf{F} = m\\mathbf{a}$.",
          "Parallel to $\\mathbf{i}$: the $\\mathbf{j}$-component is zero. In the direction of $p\\mathbf{i} + q\\mathbf{j}$: the components are in the ratio $p : q$, with the same signs as $p$ and $q$."],
        traps: [
          {text: "Putting $\\mathbf{c} = \\mathbf{0}$ because the time is small, when the given position is not at $t = 0$."},
          {text: "Finding the distance between two times from $|\\mathbf{r}|$ at the later time only."},
          {text: "Adding the components to find a speed. It is $\\sqrt{x^2 + y^2}$."}],
        variations: [
          { v: "A", t: "Differentiate twice", m: 9,
            q: "At time $t$ seconds, $t \\ge 0$, a particle $P$ has position vector $\\mathbf{r} = (t^3 - 4t)\\mathbf{i} + (5t - 2t^2)\\mathbf{j}$ metres. Find (a) the speed of $P$ when $t = 2$, (4) (b) the value of $t$ when $P$ is moving parallel to $\\mathbf{i}$, (2) (c) the value of $t$ when the magnitude of the acceleration of $P$ is 5 m s$^{-2}$. (3)",
            steps: [
              ["(a) $\\mathbf{v} = (3t^2 - 4)\\mathbf{i} + (5 - 4t)\\mathbf{j}$", "M1 A1", "Differentiates each component"],
              ["$t = 2$: $8\\mathbf{i} - 3\\mathbf{j}$, speed $\\sqrt{8^2 + 3^2}$", "M1", "Pythagoras on the velocity"],
              ["$= 8.54$ m s$^{-1}$", "A1", "awrt 8.5, or $\\sqrt{73}$"],
              ["(b) $5 - 4t = 0$", "M1", "$\\mathbf{j}$-component of $\\mathbf{v}$ is zero"],
              ["$t = 1.25$", "A1", ""],
              ["(c) $\\mathbf{a} = 6t\\mathbf{i} - 4\\mathbf{j}$", "B1ft", ""],
              ["$(6t)^2 + 4^2 = 25$", "M1", ""],
              ["$t = 0.5$", "A1", "Positive root only"]] },
          { v: "B", t: "Integrate an acceleration", m: 9,
            q: "A particle $P$ of mass 0.5 kg moves in a plane. At time $t$ seconds, $t \\ge 0$, its acceleration is $\\left((2t - 3)\\mathbf{i} + 3t^{\\frac{1}{2}}\\mathbf{j}\\right)$ m s$^{-2}$. When $t = 0$ its velocity is $(-4\\mathbf{i} + 2\\mathbf{j})$ m s$^{-1}$. (a) Find the velocity of $P$ at time $t$. (4) (b) Find the value of $t$ when $P$ is moving in a direction perpendicular to $\\mathbf{i}$. (2) (c) Find the magnitude of the resultant force on $P$ at this time. (3)",
            steps: [
              ["(a) $\\mathbf{v} = (t^2 - 3t)\\mathbf{i} + 2t^{\\frac{3}{2}}\\mathbf{j} + \\mathbf{c}$", "M1 A1", "Integrates both components"],
              ["$\\mathbf{c} = -4\\mathbf{i} + 2\\mathbf{j}$", "M1", "Uses the velocity at $t = 0$"],
              ["$\\mathbf{v} = (t^2 - 3t - 4)\\mathbf{i} + \\left(2t^{\\frac{3}{2}} + 2\\right)\\mathbf{j}$", "A1", ""],
              ["(b) $t^2 - 3t - 4 = 0$", "M1", "$\\mathbf{i}$-component zero"],
              ["$(t - 4)(t + 1) = 0$, so $t = 4$", "A1", "Rejects $t = -1$"],
              ["(c) $\\mathbf{a} = 5\\mathbf{i} + 6\\mathbf{j}$", "B1", ""],
              ["$|\\mathbf{F}| = 0.5\\sqrt{5^2 + 6^2}$", "M1", "$|\\mathbf{F}| = m|\\mathbf{a}|$"],
              ["$= 3.91$ N", "A1", "awrt 3.9"]] },
          { v: "C", t: "A position that is not at t = 0", m: 9,
            q: "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] At time $t$ seconds, $t \\ge 0$, the velocity of a particle $P$ is $\\left((3t^2 - 2)\\mathbf{i} + (8 - 2t)\\mathbf{j}\\right)$ m s$^{-1}$. When $t = 1$ the position vector of $P$ relative to a fixed origin $O$ is $(2\\mathbf{i} + 3\\mathbf{j})$ m. (a) Find the position vector of $P$ at time $t$. (4) (b) Find the distance of $P$ from $O$ when $t = 2$. (2) (c) Find the bearing on which $P$ is moving when $t = 2$. (3)",
            steps: [
              ["(a) $\\mathbf{r} = (t^3 - 2t)\\mathbf{i} + (8t - t^2)\\mathbf{j} + \\mathbf{c}$", "M1 A1", ""],
              ["$t = 1$: $-\\mathbf{i} + 7\\mathbf{j} + \\mathbf{c} = 2\\mathbf{i} + 3\\mathbf{j}$, so $\\mathbf{c} = 3\\mathbf{i} - 4\\mathbf{j}$", "M1", "$\\mathbf{c}$ is not the given position"],
              ["$\\mathbf{r} = (t^3 - 2t + 3)\\mathbf{i} + (8t - t^2 - 4)\\mathbf{j}$", "A1", ""],
              ["(b) $t = 2$: $7\\mathbf{i} + 8\\mathbf{j}$, distance $\\sqrt{7^2 + 8^2}$", "M1", ""],
              ["$= 10.6$ m", "A1", "awrt 10.6, or $\\sqrt{113}$"],
              ["(c) $\\mathbf{v} = 10\\mathbf{i} + 4\\mathbf{j}$", "B1", "Direction of motion comes from $\\mathbf{v}$"],
              ["$\\tan^{-1}\\frac{10}{4}$", "M1", "Angle from north"],
              ["$= 068°$", "A1", "awrt 068°"]],
            trap: "$7\\mathbf{i} + 8\\mathbf{j}$ gives 041°, the bearing of $P$ from $O$, not its direction of motion." },
          { v: "D", t: "A force that changes with time", m: 9,
            q: "A particle $P$ of mass 0.5 kg starts from rest at the origin $O$. At time $t$ seconds, $t \\ge 0$, the only force acting on $P$ is $(1.25t\\mathbf{i} + 3\\mathbf{j})$ N. (a) Find the value of $t$ when the magnitude of the force is 5 N. (3) (b) Find the distance of $P$ from $O$ at this time. (6)",
            steps: [
              ["(a) $(1.25t)^2 + 3^2 = 5^2$", "M1 A1", ""],
              ["$1.25t = 4$, so $t = 3.2$", "A1", ""],
              ["(b) $\\mathbf{a} = \\frac{1}{0.5}\\mathbf{F} = 2.5t\\mathbf{i} + 6\\mathbf{j}$", "B1", "$\\mathbf{F} = m\\mathbf{a}$"],
              ["$\\mathbf{v} = 1.25t^2\\mathbf{i} + 6t\\mathbf{j}$", "M1 A1", "From rest, so no constant"],
              ["$\\mathbf{r} = \\frac{5t^3}{12}\\mathbf{i} + 3t^2\\mathbf{j}$", "M1", "Integrates again; at $O$ when $t = 0$"],
              ["$t = 3.2$: $13.65\\ldots\\mathbf{i} + 30.72\\mathbf{j}$, so $\\sqrt{13.65\\ldots^2 + 30.72^2}$", "M1", ""],
              ["$= 33.6$ m", "A1", "awrt 33.6"]] }
        ] }
    ],
    practice: [
      [1, 5, "A particle $P$ moves along a straight line. At time $t$ seconds, $t \\ge 0$, its displacement from a fixed point $O$ is $s = 2t^3 - 15t^2 + 24t$ metres.", [], { parts: [
        [3, "Find the values of $t$ when $P$ is instantaneously at rest.", ["M1: $v = 6t^2 - 30t + 24$", "M1: $6(t - 1)(t - 4) = 0$", "A1: $t = 1$ and $t = 4$"]],
        [2, "Find the acceleration of $P$ when $t = 4$.", ["M1: $a = 12t - 30$", "A1: 18 m s$^{-2}$"]]],
        arch: "m.calculus-1d"}],
      [1, 5, "At time $t$ seconds, $t \\ge 0$, a particle has position vector $\\mathbf{r} = (t^3 - 2t^2)\\mathbf{i} + (t^3 - 5)\\mathbf{j}$ metres.", [], { parts: [
        [3, "Find the velocity of the particle when $t = 2$.", ["M1: differentiates both components", "A1: $(3t^2 - 4t)\\mathbf{i} + 3t^2\\mathbf{j}$", "A1: $(4\\mathbf{i} + 12\\mathbf{j})$ m s$^{-1}$"]],
        [2, "Find the acceleration of the particle when $t = 2$.", ["M1: $(6t - 4)\\mathbf{i} + 6t\\mathbf{j}$", "A1: $(8\\mathbf{i} + 12\\mathbf{j})$ m s$^{-2}$"]]],
        arch: "m.calculus-vector"}],
      [2, 9, "A particle $P$ moves along a straight line. At time $t$ seconds, $t \\ge 0$, its velocity is $v = t^2 - 9t + 14$ m s$^{-1}$.", [], { parts: [
        [3, "Find the least velocity of $P$.", ["M1: $2t - 9 = 0$, or completes the square", "A1: $t = 4.5$", "A1: $-6.25$ m s$^{-1}$"]],
        [6, "Find the total distance travelled by $P$ in the interval $0 \\le t \\le 5$.", ["M1: $(t - 2)(t - 7) = 0$", "A1: $P$ turns round at $t = 2$ only, in this interval", "M1: $\\frac{t^3}{3} - \\frac{9t^2}{2} + 14t$", "A1: $\\frac{38}{3}$ for $0 \\le t \\le 2$", "M1: $\\frac{38}{3} + \\frac{27}{2}$, with the second part made positive", "A1: $\\frac{157}{6} = 26.2$ m (awrt 26.2)"]]],
        arch: "m.calculus-1d"}],
      [2, 8, "A car starts from rest at a set of traffic lights and moves along a straight road. For $0 \\le t \\le 18$ its acceleration at time $t$ seconds is $\\left(3 - \\frac{t}{6}\\right)$ m s$^{-2}$. After 18 seconds it moves at a constant speed.", [], { parts: [
        [3, "Show that the constant speed of the car is 27 m s$^{-1}$.", ["M1: $v = 3t - \\frac{t^2}{12} + c$", "A1: $c = 0$ because the car starts from rest", "A1*: $54 - 27 = 27$"]],
        [5, "Find the total time the car takes to travel 1 km from the lights.", ["M1: $s = \\frac{3t^2}{2} - \\frac{t^3}{36}$", "A1: 324 m in the first 18 s", "M1: $324 + 27T = 1000$", "A1: $T = 25.03\\ldots$", "A1: 43 s (awrt 43.0)"]]],
        arch: "m.calculus-1d"}],
      [2, 9, "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] At time $t$ seconds, $t \\ge 0$, the velocity of a particle $P$ is $\\left(3t^{\\frac{1}{2}}\\mathbf{i} + (4 - t)\\mathbf{j}\\right)$ m s$^{-1}$.", [], { parts: [
        [3, "Find the exact speed of $P$ when $t = 1$, and the bearing on which it is then moving.", ["M1: $3\\mathbf{i} + 3\\mathbf{j}$ and $\\sqrt{3^2 + 3^2}$", "A1: $3\\sqrt{2}$ m s$^{-1}$", "B1: 045°"]],
        [6, "When $t = 0$ the position vector of $P$ relative to a fixed origin $O$ is $(-8\\mathbf{i} + \\mathbf{j})$ m. Find the distance of $P$ from $O$ at the instant when $P$ is moving due east.", ["M1: $2t^{\\frac{3}{2}}\\mathbf{i} + \\left(4t - \\frac{t^2}{2}\\right)\\mathbf{j} + \\mathbf{c}$", "A1: correct integration", "A1: $\\mathbf{c} = -8\\mathbf{i} + \\mathbf{j}$", "B1: moving due east when $t = 4$", "M1: $\\mathbf{r} = 8\\mathbf{i} + 9\\mathbf{j}$ and Pythagoras", "A1: 12.0 m (awrt), or $\\sqrt{145}$"]]],
        arch: "m.calculus-vector"}],
      [3, 9, "A particle $P$ moves along the $x$-axis. At time $t$ seconds, $t \\ge 0$, its displacement from the origin is $x = t^4 - 8t^3 + 18t^2$ metres.", [], { parts: [
        [3, "Find the times when $P$ is instantaneously at rest.", ["M1: $\\frac{\\mathrm{d}x}{\\mathrm{d}t} = 4t^3 - 24t^2 + 36t$", "M1: $4t(t - 3)^2 = 0$", "A1: $t = 0$ and $t = 3$"]],
        [2, "Explain why $P$ never changes its direction of motion.", ["M1: $(t - 3)^2 \\ge 0$ and $t \\ge 0$", "A1: so $v \\ge 0$ for all $t \\ge 0$, and the sign of $v$ does not change at $t = 3$"]],
        [4, "Find the greatest speed of $P$ in the interval $0 \\le t \\le 3$.", ["M1: $\\frac{\\mathrm{d}v}{\\mathrm{d}t} = 12t^2 - 48t + 36$", "M1: $12(t - 1)(t - 3) = 0$", "A1: $t = 1$ (at $t = 3$ the speed is 0)", "A1: 16 m s$^{-1}$"]]],
        arch: "m.calculus-1d"}],
      [3, 8, "At time $t$ seconds, $t \\ge 0$, the position vector of a particle $P$ relative to a fixed origin $O$ is $\\mathbf{r} = t^2\\mathbf{i} + \\left(\\frac{t^3}{3} - 4t\\right)\\mathbf{j}$ metres. When $t = T$, where $T > 0$, the acceleration of $P$ is perpendicular to its velocity.", [], { parts: [
        [6, "Show that $T = \\sqrt{2}$.", ["M1: $\\mathbf{v} = 2t\\mathbf{i} + (t^2 - 4)\\mathbf{j}$", "A1: correct $\\mathbf{v}$", "A1: $\\mathbf{a} = 2\\mathbf{i} + 2t\\mathbf{j}$", "M1: perpendicular, so $2t \\times 2 + (t^2 - 4) \\times 2t = 0$ (oe with gradients)", "A1: $2t^3 - 4t = 0$", "A1*: $T > 0$, so $T^2 = 2$ and $T = \\sqrt{2}$"]],
        [2, "Find the exact speed of $P$ when $t = T$.", ["M1: $\\sqrt{(2\\sqrt{2})^2 + (-2)^2}$", "A1: $2\\sqrt{3}$ m s$^{-1}$"]]],
        arch: "m.calculus-vector"}],
      [3, 8, "A particle $P$ of mass 3 kg moves under the action of a single force $(6t\\mathbf{i} - 12\\mathbf{j})$ N, where $t$ seconds is the time, $t \\ge 0$. When $t = 0$ the velocity of $P$ is $(\\mathbf{i} + 8\\mathbf{j})$ m s$^{-1}$.", [], { parts: [
        [4, "Find the velocity of $P$ at time $t$.", ["M1: $\\mathbf{a} = 2t\\mathbf{i} - 4\\mathbf{j}$", "M1: integrates: $t^2\\mathbf{i} - 4t\\mathbf{j} + \\mathbf{c}$", "A1: correct integration", "A1: $(1 + t^2)\\mathbf{i} + (8 - 4t)\\mathbf{j}$"]],
        [4, "Find the magnitude of the displacement of $P$ from its starting point at the instant when it is moving parallel to $\\mathbf{i}$.", ["B1: $t = 2$", "M1: $\\left(t + \\frac{t^3}{3}\\right)\\mathbf{i} + (8t - 2t^2)\\mathbf{j}$", "A1: $\\frac{14}{3}\\mathbf{i} + 8\\mathbf{j}$", "A1: 9.26 m (awrt 9.3)"]]],
        arch: "m.calculus-vector"}]
    ]
  };

  /* ================= M7.5 Projectiles ================= */
  L["M7.5"] = {
    archetypes: [
      { id: "m.projectiles",
        rules: [
          "Resolve the launch velocity once: $U\\cos\\alpha$ across and $U\\sin\\alpha$ up. Then keep the two directions apart; only the time $t$ is shared.",
          "Across: no acceleration, $x = (U\\cos\\alpha)t$. Up: $a = -g$, $y = (U\\sin\\alpha)t - \\frac{1}{2}gt^2$.",
          "Greatest height: the VERTICAL velocity is zero. The ball still has its horizontal velocity there.",
          "Speed at a point needs both components: $\\sqrt{v_x^2 + v_y^2}$. Its direction is $\\tan^{-1}\\frac{|v_y|}{v_x}$ to the horizontal.",
          "If $\\tan\\alpha = \\frac{3}{4}$, use $\\sin\\alpha = \\frac{3}{5}$ and $\\cos\\alpha = \\frac{4}{5}$ exactly; do not work out the angle."],
        traps: [
          {text: "Putting the launch speed $U$ itself into a vertical equation instead of $U\\sin\\alpha$."},
          {text: "Giving the vertical velocity at landing as the speed at landing."},
          {text: "From a height: writing $y = 0$ at the ground when the origin is the launch point. It is $y = -h$."},
          {text: "Projected horizontally: the initial vertical velocity is 0, not $U$."}],
        variations: [
          { v: "A", t: "From level ground: height, range, speed", m: 10,
            q: "A particle is projected from a point $O$ on horizontal ground with speed 24.5 m s$^{-1}$ at an angle $\\alpha$ above the horizontal, where $\\tan\\alpha = \\frac{4}{3}$. It moves freely under gravity until it hits the ground at $A$. Find (a) the greatest height of the particle above the ground, (3) (b) the distance $OA$, (4) (c) the speed of the particle 3 seconds after it is projected. (3)",
            steps: [
              ["(a) Vertical component $24.5 \\times \\frac{4}{5} = 19.6$", "B1", "$\\sin\\alpha = \\frac{4}{5}$"],
              ["$0 = 19.6^2 - 2 \\times 9.8h$", "M1", "Vertical velocity zero at the top"],
              ["$h = 19.6$ m", "A1", "Accept 20"],
              ["(b) $0 = 19.6t - 4.9t^2$", "M1", "Back at ground level"],
              ["$t = 4$", "A1", ""],
              ["$OA = 24.5 \\times \\frac{3}{5} \\times 4$", "M1", "Horizontal speed 14.7"],
              ["$= 59$ m", "A1", "59 or 58.8"],
              ["(c) $v_y = 19.6 - 9.8 \\times 3 = -9.8$", "M1", ""],
              ["$\\sqrt{14.7^2 + 9.8^2}$", "M1", "Both components"],
              ["$= 18$ m s$^{-1}$", "A1", "18 or 17.7"]] },
          { v: "B", t: "Thrown horizontally from a height", m: 9,
            q: "A stone is thrown horizontally with speed 15 m s$^{-1}$ from the top of a vertical building 40 m high. It moves freely under gravity and hits the horizontal ground at $A$. Find (a) the time the stone takes to reach the ground, (3) (b) the distance of $A$ from the foot of the building, (2) (c) the speed of the stone as it hits the ground, (3) (d) the angle its direction of motion then makes with the ground. (1)",
            steps: [
              ["(a) Down: $40 = \\frac{1}{2} \\times 9.8t^2$", "M1 A1", "Initial vertical velocity 0"],
              ["$t = 2.9$ s", "A1", "2.9 or 2.86"],
              ["(b) $15 \\times 2.857\\ldots$", "M1", "Horizontal speed × time"],
              ["$= 43$ m", "A1", "43 or 42.9"],
              ["(c) $v_y = 9.8 \\times 2.857\\ldots = 28$", "B1", "Or $v_y^2 = 2 \\times 9.8 \\times 40$"],
              ["$\\sqrt{15^2 + 28^2}$", "M1", ""],
              ["$= 32$ m s$^{-1}$", "A1", "32 or 31.8"],
              ["(d) $\\tan^{-1}\\frac{28}{15} = 62°$", "B1ft", "awrt 62°"]],
            trap: "$v^2 = 15^2 + 2 \\times 9.8 \\times 40$ is not $v^2 = u^2 + 2as$ for one direction: it uses the horizontal 15 and the vertical fall in one equation. Find $v_y$ first, then use Pythagoras." },
          { v: "C", t: "Does it clear the wall?", m: 8,
            q: "A ball is kicked from a point $O$ on horizontal ground with speed 21 m s$^{-1}$ at 35° above the horizontal. A vertical wall 3 m high stands 30 m from $O$, and the path of the ball is in a vertical plane perpendicular to the wall. The ball is modelled as a particle moving freely under gravity. (a) Show that the ball passes over the wall. (5) (b) Determine whether the ball is rising or falling as it passes over the wall. (2) (c) State one limitation of the model. (1)",
            fig: {x: [-2, 46], y: [0, 9.5], w: 480, h: 220, axes: {x: "x (m)", y: "y (m)", xt: [{v: 30, label: "30"}], yt: [{v: 3, label: "3"}]}, items: [{param: {x: "17.2*t", y: "12.05*t-4.9*t^2"}, t: [0, 2.459], c: "accent", w: 2.4}, {pt: [0, 0], label: "", pos: "nw", i: false}, {line: [[-2, 0], [46, 0]], c: "muted", w: 2}, {line: [[30, 0], [30, 3]], c: "text2", w: 5}, {vec: [[0, 0], [7, 4.9]], label: "21", lpos: 0.8, loff: -12}]},
            steps: [
              ["(a) $30 = (21\\cos 35°)t$", "M1", "Time to reach the wall"],
              ["$t = 1.743\\ldots$", "A1", ""],
              ["$y = (21\\sin 35°) \\times 1.743\\ldots - 4.9 \\times 1.743\\ldots^2$", "M1 A1", "Height at that time"],
              ["$y = 6.10\\ldots > 3$, so the ball passes over the wall", "A1", "Comparison and conclusion"],
              ["(b) $v_y = 21\\sin 35° - 9.8 \\times 1.743\\ldots = -5.0\\ldots$", "M1", "Or time to the top is 1.23 s"],
              ["Negative, so the ball is falling", "A1", ""],
              ["(c) For example: air resistance is ignored", "B1", "Or the size or spin of the ball, or wind"]] },
          { v: "D", t: "Find the launch speed from a point on the path", m: 9,
            q: "A basketball player throws a ball from a point $A$, 2.1 m above the floor. The ball leaves her hand with speed $U$ m s$^{-1}$ at 50° above the horizontal and passes through a point $B$, which is 3 m above the floor and 6 m horizontally from $A$. The ball is modelled as a particle moving freely under gravity. (a) Find the value of $U$. (6) (b) Find the greatest height of the ball above the floor. (3)",
            steps: [
              ["(a) Across: $6 = (U\\cos 50°)t$", "M1 A1", ""],
              ["Up: $0.9 = (U\\sin 50°)t - 4.9t^2$", "M1 A1", "$B$ is 0.9 m above $A$"],
              ["Substitute $Ut = \\frac{6}{\\cos 50°}$: $0.9 = 6\\tan 50° - 4.9t^2$, so $t = 1.129\\ldots$", "dM1", "Removes $U$; depends on both M marks"],
              ["$U = \\frac{6}{1.129\\ldots \\cos 50°} = 8.3$", "A1", "8.3 or 8.26"],
              ["(b) $0 = (8.26\\ldots\\sin 50°)^2 - 2 \\times 9.8s$", "M1", "Vertical velocity zero"],
              ["$s = 2.04\\ldots$", "A1ft", ""],
              ["$2.1 + 2.04\\ldots = 4.1$ m", "A1", "4.1 or 4.15 (4.14 from a rounded $U$ is accepted)"]] }
        ] },
      { id: "m.projectile-proof", title: "Show that: the range, the path, or an equation in $\\tan\\alpha$", match: "show|trajectory",
        rules: [
          "Start from the two equations of motion, with letters. Quoting a formula for the range, the height or the path scores nothing in a \"show that\".",
          "To remove the time, make $t$ the subject of the HORIZONTAL equation, $t = \\frac{x}{U\\cos\\alpha}$, and substitute.",
          "$\\frac{1}{\\cos^2\\alpha} = \\sec^2\\alpha = 1 + \\tan^2\\alpha$ turns the equation of the path into a quadratic in $\\tan\\alpha$.",
          "$2\\sin\\alpha\\cos\\alpha = \\sin 2\\alpha$ gives the range in one term.",
          "Every line is needed; the last mark is for reaching the printed answer with no slips."],
        traps: [
          {text: "Squaring only part of the fraction: $t^2 = \\frac{x^2}{U^2\\cos^2\\alpha}$, with $U$ squared too."},
          {text: "Putting the given point into the path with the sign of $y$ wrong when the point is below the start."},
          {text: "Finding one value of $\\tan\\alpha$ when the quadratic has two."}],
        variations: [
          { v: "A", t: "Derive the range, then its greatest value", m: 7,
            q: "A particle is projected from a point on horizontal ground with speed $U$ at an angle $\\alpha$ above the horizontal. It moves freely under gravity and lands at a horizontal distance $R$ from its starting point. (a) Show that $R = \\frac{U^2\\sin 2\\alpha}{g}$. (5) (b) Given that $U$ is fixed and $\\alpha$ can change, find the greatest value of $R$ and the value of $\\alpha$ that gives it. (2)",
            steps: [
              ["(a) Up: $0 = (U\\sin\\alpha)t - \\frac{1}{2}gt^2$", "M1", "Same level, so $y = 0$"],
              ["$t = \\frac{2U\\sin\\alpha}{g}$", "A1", "$t = 0$ is the start"],
              ["Across: $R = U\\cos\\alpha \\times \\frac{2U\\sin\\alpha}{g}$", "M1 A1", ""],
              ["$2\\sin\\alpha\\cos\\alpha = \\sin 2\\alpha$, so $R = \\frac{U^2\\sin 2\\alpha}{g}$", "A1*", "The identity must be seen"],
              ["(b) Greatest when $\\sin 2\\alpha = 1$", "M1", ""],
              ["$\\alpha = 45°$ and $R = \\frac{U^2}{g}$", "A1", "Both"]] },
          { v: "B", t: "A point on the path: two angles", m: 11,
            q: "A ball is projected from a point $O$ on horizontal ground with speed 21 m s$^{-1}$ at an angle $\\alpha$ above the horizontal. It passes through the point $A$, which is 30 m horizontally from $O$ and 10 m above the ground. The ball is modelled as a particle moving freely under gravity. (a) Show that $\\tan^2\\alpha - 3\\tan\\alpha + 2 = 0$. (6) (b) Hence find the two possible values of $\\alpha$. (2) (c) Find the least possible time for the ball to travel from $O$ to $A$. (3)",
            steps: [
              ["(a) Across: $30 = (21\\cos\\alpha)t$", "M1", ""],
              ["$t = \\frac{10}{7\\cos\\alpha}$", "A1", ""],
              ["Up: $10 = (21\\sin\\alpha)t - 4.9t^2$", "M1", ""],
              ["$10 = 30\\tan\\alpha - \\frac{10}{\\cos^2\\alpha}$", "A1", "$4.9 \\times \\frac{100}{49} = 10$"],
              ["$10 = 30\\tan\\alpha - 10(1 + \\tan^2\\alpha)$", "M1", "Uses $\\sec^2\\alpha = 1 + \\tan^2\\alpha$"],
              ["$10\\tan^2\\alpha - 30\\tan\\alpha + 20 = 0$, then divide by 10", "A1*", ""],
              ["(b) $(\\tan\\alpha - 1)(\\tan\\alpha - 2) = 0$", "M1", "\"Hence\": from the printed equation"],
              ["$\\alpha = 45°$ or $63.4°$", "A1", "Accept 63°"],
              ["(c) $t$ is least when $\\cos\\alpha$ is greatest, so $\\alpha = 45°$", "M1", "The smaller angle has the greater horizontal speed"],
              ["$t = \\frac{10}{7\\cos 45°}$", "M1", ""],
              ["$= 2.0$ s", "A1", "2.0 or 2.02"]] },
          { v: "C", t: "The launch angle from the height and the range", m: 7,
            q: "A particle is projected from a point on horizontal ground at an angle $\\alpha$ above the horizontal and moves freely under gravity. Its greatest height above the ground is $H$ and its range on the ground is $R$. (a) Show that $\\tan\\alpha = \\frac{4H}{R}$. (5) (b) Find $\\alpha$ for a ball that rises 12 m and lands 60 m away. (2)",
            steps: [
              ["(a) $H = \\frac{U^2\\sin^2\\alpha}{2g}$ from $0 = (U\\sin\\alpha)^2 - 2gH$", "M1 A1", "Derived, not quoted"],
              ["$R = U\\cos\\alpha \\times \\frac{2U\\sin\\alpha}{g} = \\frac{2U^2\\sin\\alpha\\cos\\alpha}{g}$", "M1 A1", "Time of flight from $0 = (U\\sin\\alpha)t - \\frac{1}{2}gt^2$"],
              ["$\\frac{4H}{R} = \\frac{2U^2\\sin^2\\alpha}{g} \\times \\frac{g}{2U^2\\sin\\alpha\\cos\\alpha} = \\frac{\\sin\\alpha}{\\cos\\alpha} = \\tan\\alpha$", "A1*", ""],
              ["(b) $\\tan\\alpha = \\frac{48}{60}$", "M1", ""],
              ["$\\alpha = 38.7°$", "A1", "Accept 39°"]] },
          { v: "D", t: "The path from a vector velocity", m: 9,
            q: "A particle $P$ is projected from an origin $O$ on horizontal ground with velocity $(14\\mathbf{i} + 21\\mathbf{j})$ m s$^{-1}$, where $\\mathbf{i}$ is horizontal and $\\mathbf{j}$ is vertically upwards. It moves freely under gravity. At time $t$ seconds the position vector of $P$ is $(x\\mathbf{i} + y\\mathbf{j})$ m. (a) Show that $y = \\frac{3x}{2} - \\frac{x^2}{40}$. (4) (b) Hence find the horizontal distance that $P$ travels while it is more than 20 m above the ground. (3) (c) Use the equation of the path to find the greatest height of $P$. (2)",
            steps: [
              ["(a) $x = 14t$ and $y = 21t - 4.9t^2$", "M1 A1", "One for each direction"],
              ["$t = \\frac{x}{14}$: $y = 21 \\times \\frac{x}{14} - 4.9 \\times \\frac{x^2}{196}$", "M1", "Removes $t$"],
              ["$y = \\frac{3x}{2} - \\frac{x^2}{40}$", "A1*", ""],
              ["(b) $\\frac{3x}{2} - \\frac{x^2}{40} = 20$, so $x^2 - 60x + 800 = 0$", "M1", ""],
              ["$x = 20$ and $x = 40$", "A1", ""],
              ["$40 - 20 = 20$ m", "A1", ""],
              ["(c) By symmetry the top is at $x = 30$ (or $\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 0$)", "M1", "Halfway between the two roots"],
              ["$45 - 22.5 = 22.5$ m", "A1", "Accept 23"]] }
        ] }
    ],
    practice: [
      [1, 5, "A marble rolls off the edge of a horizontal table with speed 3 m s$^{-1}$. The top of the table is 1.25 m above a horizontal floor. Modelling the marble as a particle moving freely under gravity, find the time it takes to reach the floor and the horizontal distance it travels in this time.",
        ["M1: $1.25 = \\frac{1}{2} \\times 9.8t^2$", "A1: correct equation, with initial vertical velocity 0", "A1: 0.51 s (0.51 or 0.505)", "M1: $3 \\times 0.505\\ldots$", "A1: 1.5 m (1.5 or 1.52)"], {arch: "m.projectiles"}],
      [1, 5, "A particle is projected from a point on horizontal ground with velocity $(20\\mathbf{i} + 14.7\\mathbf{j})$ m s$^{-1}$, where $\\mathbf{i}$ is horizontal and $\\mathbf{j}$ is vertically upwards. It moves freely under gravity.", [], { parts: [
        [2, "Find the greatest height of the particle above the ground.", ["M1: $0 = 14.7^2 - 2 \\times 9.8h$", "A1: 11 m (11 or 11.0)"]],
        [3, "Find the distance between the point of projection and the point where the particle lands.", ["M1: $0 = 14.7t - 4.9t^2$", "A1: $t = 3$", "A1: 60 m"]]],
        arch: "m.projectiles"}],
      [2, 9, "The figure shows the path of a stone projected with speed 25 m s$^{-1}$ from the point $B$ at the top of a vertical cliff 40 m high, at an angle $\\alpha$ above the horizontal, where $\\tan\\alpha = \\frac{3}{4}$. The stone moves freely under gravity and hits the sea at $A$.", [], { parts: [
        [5, "Find the horizontal distance of $A$ from the foot of the cliff.", ["M1: $-40 = 15t - 4.9t^2$", "A1: correct equation, with $25\\sin\\alpha = 15$", "dM1: $t = 4.77\\ldots$ from the quadratic, positive root", "M1: $20 \\times 4.77\\ldots$", "A1: 95 m (95 or 95.4)"]],
        [4, "Find the speed of the stone as it hits the sea.", ["M1: $v_y^2 = 15^2 + 2 \\times 9.8 \\times 40$, or $v_y = 15 - 9.8 \\times 4.77\\ldots$", "A1: $v_y^2 = 1009$ (or $v_y = -31.7\\ldots$)", "M1: $\\sqrt{20^2 + 1009}$", "A1: 38 m s$^{-1}$ (38 or 37.5)"]]],
        arch: "m.projectiles", fig: {x: [-8, 108], y: [0, 62], w: 480, h: 220, axes: {x: "x (m)", y: "y (m)", xt: [], yt: [{v: 40, label: "40"}]}, items: [{param: {x: "20*t", y: "40+15*t-4.9*t^2"}, t: [0, 4.772], c: "accent", w: 2.4}, {pt: [0, 40], label: "B", pos: "nw", i: false}, {pt: [95.4, 0], label: "A", pos: "ne", i: false}, {line: [[-8, 0], [108, 0]], c: "muted", w: 2}, {line: [[0, 0], [0, 40]], c: "muted", w: 3}, {vec: [[0, 40], [14, 50.5]], label: "25", lpos: 0.7, loff: -12}]}}],
      [2, 8, "A ball is projected with speed $U$ m s$^{-1}$ at 45° above the horizontal from a point $O$ on horizontal ground. It moves freely under gravity. When its horizontal distance from $O$ is $x$ metres its height above the ground is $y$ metres.", [], { parts: [
        [4, "Show that $y = x - \\frac{gx^2}{U^2}$.", ["M1: $x = (U\\cos 45°)t$ and $y = (U\\sin 45°)t - \\frac{1}{2}gt^2$", "M1: substitutes $t = \\frac{x}{U\\cos 45°}$", "A1: $y = x\\tan 45° - \\frac{gx^2}{2U^2\\cos^2 45°}$", "A1*: $\\tan 45° = 1$ and $\\cos^2 45° = \\frac{1}{2}$, giving the printed answer"]],
        [4, "A fence 2.5 m high stands 20 m from $O$. Find the least value of $U$ for which the ball passes over the fence.", ["M1: $2.5 = 20 - \\frac{9.8 \\times 400}{U^2}$", "A1: correct equation", "M1: $U^2 = \\frac{3920}{17.5} = 224$", "A1: 15 (15 or 15.0)"]]],
        arch: "m.projectile-proof"}],
      [2, 6, "A particle is projected with speed $U$ m s$^{-1}$ at an angle $\\alpha$ above the horizontal from a point on horizontal ground. It moves freely under gravity. After 1.5 seconds it is moving horizontally, and it lands 63 m from its starting point. Find the value of $U$ and the value of $\\alpha$.",
        ["M1: $0 = U\\sin\\alpha - 9.8 \\times 1.5$", "A1: $U\\sin\\alpha = 14.7$", "M1: time of flight 3 s, so $3U\\cos\\alpha = 63$", "A1: $U\\cos\\alpha = 21$", "M1: $\\sqrt{14.7^2 + 21^2}$ or $\\tan\\alpha = \\frac{14.7}{21}$", "A1: $U = 26$ (25.6) and $\\alpha = 35°$ (35.0°)"], {arch: "m.projectiles"}],
      [3, 10, "A ball is projected with speed 14 m s$^{-1}$ from a point $O$ on a high balcony, at an angle $\\alpha$ to the horizontal. It moves freely under gravity and passes through a point $B$, which is 10 m horizontally from $O$ and 5 m below the level of $O$.", [], { parts: [
        [6, "Show that $\\tan^2\\alpha - 4\\tan\\alpha - 1 = 0$.", ["M1: $10 = (14\\cos\\alpha)t$", "M1: $-5 = (14\\sin\\alpha)t - 4.9t^2$", "A1: both correct", "M1: $-5 = 10\\tan\\alpha - \\frac{4.9 \\times 100}{196\\cos^2\\alpha}$", "M1: uses $\\frac{1}{\\cos^2\\alpha} = 1 + \\tan^2\\alpha$", "A1*: $-5 = 10\\tan\\alpha - 2.5(1 + \\tan^2\\alpha)$, leading to the printed equation"]],
        [4, "Find the two possible values of $\\alpha$, and describe the direction of projection for each.", ["M1: $\\tan\\alpha = 2 \\pm \\sqrt{5}$", "A1: $\\alpha = 76.7°$ or $\\alpha = -13.3°$ (awrt 77° and $-13°$)", "B1: 76.7° above the horizontal", "B1: 13.3° below the horizontal"]]],
        arch: "m.projectile-proof"}],
      [3, 9, "The figure shows two balls, $P$ and $Q$. At time $t = 0$, $P$ is thrown horizontally with speed 12 m s$^{-1}$ from the top of a tower 24.5 m high. At the same instant $Q$ is projected from a point on horizontal ground, 42 m from the foot of the tower, with speed $V$ m s$^{-1}$ at an angle $\\theta$ above the horizontal, towards the tower. The balls move freely under gravity in the same vertical plane and collide when $t = 1.75$.", [], { parts: [
        [3, "Show that $V\\sin\\theta = 14$.", ["M1: heights are equal: $24.5 - 4.9t^2 = (V\\sin\\theta)t - 4.9t^2$", "A1: $24.5 = (V\\sin\\theta)t$", "A1*: $V\\sin\\theta = \\frac{24.5}{1.75} = 14$"]],
        [4, "Find the value of $V$ and the value of $\\theta$.", ["M1: $12 \\times 1.75 + (V\\cos\\theta) \\times 1.75 = 42$", "A1: $V\\cos\\theta = 12$", "M1: $\\sqrt{14^2 + 12^2}$ or $\\tan\\theta = \\frac{14}{12}$", "A1: $V = 18.4$ and $\\theta = 49.4°$ (awrt)"]],
        [2, "Find the height above the ground at which the balls collide.", ["M1: $24.5 - 4.9 \\times 1.75^2$", "A1: 9.5 m (9.5 or 9.49)"]]],
        arch: "m.projectiles", fig: {x: [-3, 48], y: [0, 29], w: 480, h: 220, axes: {x: "x (m)", y: "y (m)", xt: [{v: 42, label: "42"}], yt: [{v: 24.5, label: "24.5"}]}, items: [{param: {x: "12*t", y: "24.5-4.9*t^2"}, t: [0, 1.75], c: "accent", w: 2.4}, {pt: [0, 24.5], label: "P", pos: "ne", i: false}, {pt: [42, 0], label: "Q", pos: "ne", i: false}, {line: [[-3, 0], [48, 0]], c: "muted", w: 2}, {line: [[0, 0], [0, 24.5]], c: "muted", w: 3}, {param: {x: "42-12*t", y: "14*t-4.9*t^2"}, t: [0, 1.75], c: "accent2", w: 2.4}, {vec: [[0, 24.5], [7, 24.5]], label: "12", lpos: 0.7, loff: -10}]}}],
      [3, 8, "In a sports hall a ball is hit from floor level with speed 18 m s$^{-1}$ at an angle $\\alpha$ above the horizontal. The ceiling is 6 m above the floor. The ball is modelled as a particle moving freely under gravity.", [], { parts: [
        [4, "Show that the ball does not hit the ceiling if $\\sin\\alpha < 0.602$.", ["M1: greatest height from $0 = (18\\sin\\alpha)^2 - 2 \\times 9.8h$", "A1: $h = \\frac{324\\sin^2\\alpha}{19.6}$", "M1: $\\frac{324\\sin^2\\alpha}{19.6} < 6$", "A1*: $\\sin^2\\alpha < 0.3629\\ldots$, so $\\sin\\alpha < 0.602\\ldots$"]],
        [4, "Hence find the greatest possible horizontal distance the ball can travel before it returns to the floor without hitting the ceiling.", ["M1: time of flight $\\frac{2 \\times 18\\sin\\alpha}{9.8}$ with $\\sin\\alpha = 0.602\\ldots$", "A1: $t = 2.21\\ldots$", "M1: $18\\cos 37.0\\ldots° \\times 2.21\\ldots$; the range increases with $\\alpha$ up to 45°, so the largest allowed angle is used", "A1: 32 m (32 or 31.8)"]]],
        arch: "m.projectile-proof"}]
    ]
  };

  /* ================= M8.1 Forces and Newton's first law ================= */
  L["M8.1"] = {
    archetypes: [
      { id: "m.friction-horizontal",
        rules: [
          "Draw every force: weight, normal reaction $R$, the push or pull, and friction $F$ opposing the motion or the motion that is about to happen.",
          "Resolve vertically first to find $R$. A pull above the horizontal makes $R$ less than $mg$; a push downwards makes it greater.",
          "Moving, or on the point of moving: $F = \\mu R$. At rest and not at the limit: friction is only as large as it needs to be, $F \\le \\mu R$.",
          "Constant velocity means the resultant force is zero: forces to the right = forces to the left.",
          "Speeding up or slowing down: resultant horizontal force $= ma$, with $R$ still from the vertical equation."],
        traps: [
          {text: "Writing $R = mg$ when a force acts at an angle."},
          {text: "Using $F = \\mu R$ for a box at rest before checking whether it is at the limit."},
          {text: "Swapping $\\sin$ and $\\cos$: the part along the floor of a force at an angle $\\theta$ to the floor is $P\\cos\\theta$."}],
        variations: [
          { v: "A", t: "Pulled by a rope at an angle, constant speed", m: 7,
            q: "A sledge of mass 35 kg is pulled along rough horizontal ground at a constant speed by a rope inclined at 25° above the horizontal, as shown in the figure. The coefficient of friction between the sledge and the ground is 0.2. The sledge is modelled as a particle and the rope as a light string. Find (a) the tension in the rope, (6) (b) the magnitude of the normal reaction of the ground on the sledge. (1)",
            fig: {w: 500, h: 190, items: [{line: [[20, 160], [480, 160]], c: "text2", w: 2}, {poly: [[210, 160], [290, 160], [290, 116], [210, 116]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[290, 138], [367, 102.1]], c: "accent", w: 2.2}, {text: [380.6, 96.6], t: "T", c: "accent", size: 12.5, b: true}, {arc: [290, 138, 48, 0, 25], label: "25°", c: "accent3"}, {line: [[290, 138], [368, 138]], c: "muted", dash: true, w: 1}]},
            steps: [
              ["(a) Vertically: $R + T\\sin 25° = 35g$", "M1 A1", "Three vertical forces", {w: 500, h: 250, items: [{line: [[20, 160], [480, 160]], c: "text2", w: 2}, {poly: [[210, 160], [290, 160], [290, 116], [210, 116]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[290, 138], [367, 102.1]], c: "accent", w: 2.2}, {text: [380.6, 96.6], t: "T", c: "accent", size: 12.5, b: true}, {arc: [290, 138, 48, 0, 25], label: "25°", c: "accent3"}, {line: [[290, 138], [368, 138]], c: "muted", dash: true, w: 1}, {vec: [[250, 116], [250, 56]], c: "text2", w: 2.2}, {text: [250, 43], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[250, 160], [250, 215]], c: "accent2", w: 2.2}, {text: [250, 228], t: "35g", c: "accent2", size: 12.5, b: true}, {vec: [[210, 150], [150, 150]], c: "danger", w: 2.2}, {text: [135, 150], t: "F", c: "danger", size: 12.5, b: true}], cap: "$T$ has an upward part, so $R$ is less than $35g$."}],
              ["Horizontally: $T\\cos 25° = F$", "B1", "Constant speed, so no resultant force"],
              ["$F = 0.2R$, so $T\\cos 25° = 0.2(35g - T\\sin 25°)$", "M1", "Moving, so friction takes its greatest value"],
              ["$T(\\cos 25° + 0.2\\sin 25°) = 68.6$", "A1", "Collects the $T$ terms"],
              ["$T = 69$ N", "A1", "69 or 69.2"],
              ["(b) $R = 35g - 69.2\\ldots\\sin 25° = 310$ N", "B1ft", "310 or 314"]],
            trap: "$R = 35g$ gives $T = 75.7$ N: the upward pull of the rope has been ignored." },
          { v: "B", t: "At rest, at the limit, or moving?", m: 7,
            q: "A box of mass 8 kg is at rest on a rough horizontal floor. The coefficient of friction between the box and the floor is $\\frac{3}{8}$. A horizontal force of magnitude $X$ newtons acts on the box. (a) Find the greatest value of $X$ for which the box stays at rest. (3) (b) State the magnitude of the friction force when $X = 20$. (1) (c) Find the acceleration of the box when $X = 40$. (3)",
            steps: [
              ["(a) $R = 8g = 78.4$", "B1", ""],
              ["$F_{\\max} = \\frac{3}{8} \\times 78.4$", "M1", ""],
              ["Greatest $X = 29$", "A1", "29 or 29.4"],
              ["(b) 20 N", "B1", "20 < 29.4, so the box stays at rest and friction balances the push"],
              ["(c) $40 - 29.4 = 8a$", "M1 A1", "Now moving, so $F = \\mu R$"],
              ["$a = 1.3$ m s$^{-2}$", "A1", "1.3 or 1.33"]] },
          { v: "C", t: "Pushed at an angle downwards", m: 7,
            q: "The figure shows a crate of mass 10 kg at rest on rough horizontal ground. A force of magnitude $P$ newtons pushes down on the crate at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{3}{4}$. The coefficient of friction between the crate and the ground is $\\frac{1}{4}$ and the crate is on the point of sliding. Find (a) the value of $P$, (6) (b) the magnitude of the normal reaction. (1)",
            fig: {w: 500, h: 190, items: [{line: [[20, 160], [480, 160]], c: "text2", w: 2}, {poly: [[210, 160], [290, 160], [290, 116], [210, 116]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[146, 68], [210, 116]], c: "accent", w: 2.2}, {text: [134, 59], t: "P", c: "accent", size: 12.5, b: true}, {arc: [210, 116, 32, 143.1, 180], label: "α", c: "accent3"}, {line: [[210, 116], [140, 116]], c: "muted", dash: true, w: 1}]},
            steps: [
              ["(a) Vertically: $R = 10g + P\\sin\\alpha = 98 + \\frac{3}{5}P$", "M1 A1", "The push has a downward part", {w: 500, h: 250, items: [{line: [[20, 160], [480, 160]], c: "text2", w: 2}, {poly: [[210, 160], [290, 160], [290, 116], [210, 116]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[146, 68], [210, 116]], c: "accent", w: 2.2}, {text: [134, 59], t: "P", c: "accent", size: 12.5, b: true}, {arc: [210, 116, 32, 143.1, 180], label: "α", c: "accent3"}, {line: [[210, 116], [140, 116]], c: "muted", dash: true, w: 1}, {vec: [[250, 116], [250, 56]], c: "text2", w: 2.2}, {text: [250, 43], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[250, 160], [250, 215]], c: "accent2", w: 2.2}, {text: [250, 228], t: "10g", c: "accent2", size: 12.5, b: true}, {vec: [[210, 150], [150, 150]], c: "danger", w: 2.2}, {text: [135, 150], t: "F", c: "danger", size: 12.5, b: true}], cap: "Pushing down makes $R$ greater than $10g$."}],
              ["Horizontally: $\\frac{4}{5}P = F$", "B1", "$\\cos\\alpha = \\frac{4}{5}$"],
              ["$\\frac{4}{5}P = \\frac{1}{4}\\left(98 + \\frac{3}{5}P\\right)$", "M1", "On the point of sliding, so $F = \\mu R$"],
              ["$0.65P = 24.5$", "A1", ""],
              ["$P = 38$", "A1", "38 or 37.7"],
              ["(b) $98 + 0.6 \\times 37.6\\ldots = 120$ N", "B1ft", "120 or 121"]] },
          { v: "D", t: "Friction as the only horizontal force", m: 6,
            q: "In a game of curling a stone of mass 18 kg is given a speed of 2.8 m s$^{-1}$ along a horizontal sheet of ice. The coefficient of friction between the stone and the ice is 0.04. The stone is modelled as a particle. (a) Find the deceleration of the stone. (3) (b) Find how far the stone slides before it stops. (2) (c) A stone of mass 20 kg is given the same speed on the same ice. State how far it slides, with a reason. (1)",
            steps: [
              ["(a) $F = 0.04 \\times 18g$", "M1", "$R = 18g$"],
              ["$-0.04 \\times 18g = 18a$", "M1", "The only horizontal force"],
              ["Deceleration $= 0.39$ m s$^{-2}$", "A1", "0.39 or 0.392"],
              ["(b) $0 = 2.8^2 - 2 \\times 0.392s$", "M1", ""],
              ["$s = 10$ m", "A1", ""],
              ["(c) The same distance: the mass cancels in $\\mu mg = ma$", "B1", "Reason needed"]] }
        ] },
      { id: "m.first-law", title: "Newton's first law: rest or constant velocity", match: "constant speed|limiting equilibrium",
        rules: [
          "Newton's first law: a particle stays at rest, or keeps moving at a constant velocity, unless a resultant force acts on it.",
          "So \"at rest\", \"constant velocity\" and \"in equilibrium\" all mean: total force zero in every direction.",
          "With vectors: add all the forces and set both the $\\mathbf{i}$-total and the $\\mathbf{j}$-total to zero.",
          "If one force is removed from a balanced set, the resultant is equal and opposite to the force removed.",
          "Tension pulls. Thrust pushes. A rod or tow-bar can do both; a string or rope can only pull."],
        traps: [
          {text: "Saying that a moving body needs a force in the direction of motion. At constant velocity the resultant is zero."},
          {text: "Saying \"the forces are equal\" with no directions. Say what balances what."},
          {text: "Treating \"constant speed\" as an acceleration of zero when the path is not a straight line."}],
        variations: [
          { v: "A", t: "Two bodies at a constant speed", m: 5,
            q: "A tractor pulls a trailer along a straight horizontal road at a constant speed. They are joined by a light horizontal tow-bar, as shown in the figure. The resistances to motion have constant magnitudes 900 N on the tractor and 650 N on the trailer. Find (a) the driving force of the tractor, (2) (b) the tension in the tow-bar, (2) and (c) state how the constant speed was used. (1)",
            fig: {w: 500, h: 165, items: [{line: [[20, 130], [480, 130]], c: "text2", w: 2}, {poly: [[60, 130], [160, 130], [160, 85], [60, 85]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [110, 108], t: "trailer", c: "text", size: 11, b: true}, {poly: [[260, 130], [380, 130], [380, 75], [260, 75]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [320, 103], t: "tractor", c: "text", size: 11, b: true}, {line: [[160, 110], [260, 110]], c: "text2", w: 2.5}]},
            steps: [
              ["(a) Whole system: $D - 900 - 650 = 0$", "M1", "The tension is internal, so it does not appear"],
              ["$D = 1550$ N", "A1", ""],
              ["(b) Trailer: $T - 650 = 0$", "M1", "Take the body with fewer forces", {w: 500, h: 175, items: [{line: [[20, 150], [480, 150]], c: "text2", w: 2}, {poly: [[80, 150], [170, 150], [170, 105], [80, 105]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [125, 128], t: "trailer", c: "text", size: 11, b: true}, {poly: [[290, 150], [380, 150], [380, 95], [290, 95]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [335, 123], t: "tractor", c: "text", size: 11, b: true}, {vec: [[80, 128], [40, 128]], c: "danger", w: 2.2}, {text: [21.9, 128], t: "650", c: "danger", size: 12.5, b: true}, {vec: [[170, 128], [205, 128]], c: "accent", w: 2.2}, {text: [220, 128], t: "T", c: "accent", size: 12.5, b: true}, {vec: [[290, 140], [255, 140]], c: "accent", w: 2.2}, {text: [240, 140], t: "T", c: "accent", size: 12.5, b: true}, {vec: [[290, 108], [255, 108]], c: "danger", w: 2.2}, {text: [234.9, 108], t: "900", c: "danger", size: 12.5, b: true}, {vec: [[380, 123], [430, 123]], c: "accent", w: 2.2}, {text: [445, 123], t: "D", c: "accent", size: 12.5, b: true}], cap: "Along the road only: the bar pulls the trailer forwards and the tractor backwards."}],
              ["$T = 650$ N", "A1", "Check: tractor $1550 - 900 - 650 = 0$"],
              ["(c) The acceleration is zero, so the resultant force on each body is zero", "B1", "Newton's first law"]] },
          { v: "B", t: "Forces in i and j that balance", m: 6,
            q: "Three forces $\\mathbf{F}_1 = (7\\mathbf{i} - 3\\mathbf{j})$ N, $\\mathbf{F}_2 = (-2\\mathbf{i} + 9\\mathbf{j})$ N and $\\mathbf{F}_3$ act on a particle, which moves with constant velocity. (a) Find $\\mathbf{F}_3$. (2) (b) Find the magnitude of $\\mathbf{F}_3$. (2) The force $\\mathbf{F}_2$ is removed. (c) Write down the resultant force now acting on the particle and state what happens to its velocity. (2)",
            steps: [
              ["(a) $\\mathbf{F}_1 + \\mathbf{F}_2 + \\mathbf{F}_3 = \\mathbf{0}$", "M1", "Constant velocity"],
              ["$\\mathbf{F}_3 = (-5\\mathbf{i} - 6\\mathbf{j})$ N", "A1", ""],
              ["(b) $\\sqrt{5^2 + 6^2}$", "M1", ""],
              ["$= 7.81$ N", "A1", "awrt 7.8, or $\\sqrt{61}$"],
              ["(c) $(2\\mathbf{i} - 9\\mathbf{j})$ N", "B1", "Equal and opposite to $\\mathbf{F}_2$"],
              ["The velocity changes: the particle accelerates in the direction of $2\\mathbf{i} - 9\\mathbf{j}$", "B1", ""]] },
          { v: "C", t: "Explain a constant velocity", m: 4,
            q: "A parachutist of total mass 72 kg falls vertically at a constant speed of 5 m s$^{-1}$. (a) Find the magnitude of the total resistance acting on the parachutist. (2) (b) A student says, \"The weight must be greater than the resistance, because the parachutist is moving down.\" Explain why the student is wrong. (2)",
            steps: [
              ["(a) Constant velocity, so resistance = weight $= 72g$", "M1", ""],
              ["$= 710$ N", "A1", "710 or 706"],
              ["(b) The velocity is constant, so the acceleration is zero", "B1", ""],
              ["By Newton's first law the resultant force is zero, so the two forces are equal. A greater weight would make the parachutist speed up", "B1", "Links the force to the acceleration, not to the motion"]] },
          { v: "D", t: "Tension or thrust?", m: 5,
            q: "A locomotive pushes a wagon along a straight horizontal track at a constant speed. They are joined by a light horizontal rod. The resistances have magnitudes 1100 N on the locomotive and 320 N on the wagon. (a) Find the force in the rod, and state whether it is a tension or a thrust. (3) (b) Find the driving force of the locomotive. (1) (c) Explain why the rod could not be replaced by a rope. (1)",
            steps: [
              ["(a) Wagon: force from the rod $- 320 = 0$", "M1", "The rod is the only thing pushing the wagon forwards"],
              ["320 N", "A1", ""],
              ["Thrust: the rod pushes the wagon away from the locomotive", "B1", ""],
              ["(b) $1100 + 320 = 1420$ N", "B1", ""],
              ["(c) A rope would go slack: it can pull but it cannot push", "B1", ""]] }
        ] }
    ],
    practice: [
      [1, 3, "A horizontal force of magnitude 42 N pulls a box of mass 14 kg along a rough horizontal floor at a constant speed. Find the coefficient of friction between the box and the floor.",
        ["B1: friction is 42 N, because the speed is constant", "M1: $42 = \\mu \\times 14g$", "A1: 0.31 (0.31 or 0.306)"], {arch: "m.friction-horizontal"}],
      [1, 4, "A puck slides in a straight line across smooth horizontal ice at a constant speed of 6 m s$^{-1}$.", [], { parts: [
        [2, "State the magnitude of the resultant force on the puck, giving a reason.", ["B1: zero", "B1: the velocity is constant, so by Newton's first law there is no resultant force"]],
        [2, "The puck then moves onto a rough horizontal surface. Describe what happens to its speed, and explain why.", ["B1: the speed decreases until the puck stops", "B1: friction acts opposite to the motion, so there is a resultant force"]]],
        arch: "m.first-law"}],
      [2, 6, "The figure shows a suitcase of mass 12 kg at rest on a rough horizontal floor. A strap attached to the suitcase is pulled with a force of 30 N at 20° above the horizontal. The suitcase stays at rest.", [], { parts: [
        [2, "Find the magnitude of the friction force on the suitcase.", ["M1: $F = 30\\cos 20°$", "A1: 28 N (28 or 28.2)"]],
        [2, "Find the magnitude of the normal reaction.", ["M1: $R + 30\\sin 20° = 12g$", "A1: 110 N (110 or 107)"]],
        [2, "Find the least possible value of the coefficient of friction between the suitcase and the floor.", ["M1: $28.19\\ldots \\le \\mu \\times 107.3\\ldots$", "A1: 0.26 (0.26 or 0.263)"]]],
        arch: "m.friction-horizontal", fig: {w: 500, h: 190, items: [{line: [[20, 160], [480, 160]], c: "text2", w: 2}, {poly: [[210, 160], [290, 160], [290, 116], [210, 116]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [250, 138], t: "12 kg", c: "text", size: 12, b: true}, {vec: [[290, 138], [369.9, 108.9]], c: "accent", w: 2.2}, {text: [389.4, 104.5], t: "30 N", c: "accent", size: 12.5, b: true}, {arc: [290, 138, 52, 0, 20], label: "20°", c: "accent3"}, {line: [[290, 138], [368, 138]], c: "muted", dash: true, w: 1}]}}],
      [2, 4, "An aircraft of mass 2400 kg flies horizontally in a straight line at a constant speed. The air resistance has magnitude 5200 N. The aircraft is modelled as a particle.", [], { parts: [
        [2, "Write down the magnitude of the thrust of the engine, and find the magnitude of the lift force.", ["B1: 5200 N", "B1: $2400g = 23\\,500$ N (accept 24 000)"]],
        [2, "The thrust is increased to 7000 N. Find the acceleration of the aircraft at this instant.", ["M1: $7000 - 5200 = 2400a$", "A1: 0.75 m s$^{-2}$"]]],
        arch: "m.first-law"}],
      [2, 5, "The forces $(a\\mathbf{i} + 5\\mathbf{j})$ N, $(4\\mathbf{i} + b\\mathbf{j})$ N and $(-9\\mathbf{i} - 2\\mathbf{j})$ N act on a particle of mass 2 kg, which is in equilibrium.", [], { parts: [
        [2, "Find the value of $a$ and the value of $b$.", ["M1: $a + 4 - 9 = 0$ and $5 + b - 2 = 0$", "A1: $a = 5$ and $b = -3$"]],
        [3, "The force $(-9\\mathbf{i} - 2\\mathbf{j})$ N is removed. Find the magnitude of the acceleration of the particle.", ["B1: resultant $9\\mathbf{i} + 2\\mathbf{j}$", "M1: $\\frac{1}{2}\\sqrt{9^2 + 2^2}$", "A1: 4.61 m s$^{-2}$ (awrt 4.6)"]]],
        arch: "m.first-law"}],
      [3, 9, "A chest of mass 16 kg stands on rough horizontal ground. The coefficient of friction between the chest and the ground is 0.3. The chest is modelled as a particle.", [], { parts: [
        [4, "A force of magnitude $P$ newtons pulls the chest upwards at 30° to the horizontal. Find the value of $P$ for which the chest is on the point of sliding.", ["M1: $R + P\\sin 30° = 16g$", "M1: $P\\cos 30° = 0.3R$", "A1: $P(\\cos 30° + 0.3\\sin 30°) = 0.3 \\times 16g$", "A1: 46 (46 or 46.3)"]],
        [2, "The force now pushes downwards at 30° to the horizontal instead. Find the new value of $P$ for which the chest is on the point of sliding.", ["M1: $R = 16g + P\\sin 30°$, so $P(\\cos 30° - 0.3\\sin 30°) = 0.3 \\times 16g$", "A1: 66 (66 or 65.7)"]],
        [3, "Show that, if the coefficient of friction were $\\mu$ with $\\mu \\ge \\sqrt{3}$, no push at this angle could move the chest, however large.", ["M1: to slide it needs $P\\cos 30° > \\mu(16g + P\\sin 30°)$", "M1: $P(\\cos 30° - \\mu\\sin 30°) > 16\\mu g$, where the right-hand side is positive", "A1*: if $\\mu \\ge \\sqrt{3}$ then $\\cos 30° - \\mu\\sin 30° \\le 0$, so this is never true"]]],
        arch: "m.friction-horizontal"}],
      [3, 8, "A block of mass $m$ is pulled along rough horizontal ground at a constant speed by a light rope with tension $T$, inclined at an angle $\\theta$ above the horizontal. The coefficient of friction between the block and the ground is $\\mu$.", [], { parts: [
        [4, "Show that $T = \\frac{\\mu mg}{\\cos\\theta + \\mu\\sin\\theta}$.", ["M1: $R = mg - T\\sin\\theta$", "M1: $T\\cos\\theta = \\mu R$", "A1: $T\\cos\\theta = \\mu mg - \\mu T\\sin\\theta$", "A1*: collects $T$ to reach the printed answer"]],
        [4, "Given that $\\theta$ can change but the block still moves at a constant speed, show that $T$ is least when $\\tan\\theta = \\mu$.", ["M1: $T$ is least when $\\cos\\theta + \\mu\\sin\\theta$ is greatest", "M1: differentiates: $-\\sin\\theta + \\mu\\cos\\theta = 0$", "A1*: $\\tan\\theta = \\mu$", "A1: greatest, not least, because the second derivative $-\\cos\\theta - \\mu\\sin\\theta$ is negative for an acute angle"]]],
        arch: "m.friction-horizontal"}]
    ]
  };

  /* ================= M8.2 Newton's second law ================= */
  L["M8.2"] = {
    archetypes: [
      { id: "m.newton-line", title: "$F = ma$ along the line of motion", match: "driving force|find F and mu",
        rules: [
          "Choose the direction of the acceleration as positive. Then: forces forwards − forces backwards $= ma$.",
          "$F$ in $F = ma$ is the RESULTANT force, in newtons, with mass in kilograms (1 tonne = 1000 kg).",
          "Forces and motion meet at $a$: find $a$ from one (suvat or $F = ma$), then use it in the other.",
          "A force that stops acting changes the acceleration: start a new suvat stage with the speed at that moment.",
          "Vertical motion: the weight $mg$ is one of the forces in the equation."],
        traps: [
          {text: "Leaving a resistance out of the equation: the driving force alone is not $ma$."},
          {text: "For braking, making the brake force act against the resistance. Both act backwards."},
          {text: "Using $mg$ for the mass, or giving the mass in tonnes."}],
        variations: [
          { v: "A", t: "Braking: from the motion to the force", m: 5,
            q: "A lorry of mass 7500 kg is moving at 18 m s$^{-1}$ along a straight horizontal road when the driver applies the brakes. The lorry stops in a distance of 45 m. As well as the braking force there is a constant resistance to motion of magnitude 1500 N. The braking force is constant. Find (a) the deceleration of the lorry, (2) (b) the magnitude of the braking force. (3)",
            steps: [
              ["(a) $0 = 18^2 + 2a \\times 45$", "M1", "Motion first"],
              ["$a = -3.6$, so the deceleration is 3.6 m s$^{-2}$", "A1", ""],
              ["(b) $B + 1500 = 7500 \\times 3.6$", "M1 A1", "Both forces act backwards"],
              ["$B = 25\\,500$ N", "A1", "Accept 26 000"]],
            trap: "$B - 1500 = 27\\,000$ treats the resistance as if it helped the lorry to move." },
          { v: "B", t: "Horizontal pull against friction", m: 7,
            q: "A box of mass 6 kg is at rest on a rough horizontal floor. The coefficient of friction between the box and the floor is 0.25. A horizontal force of magnitude 30 N is applied to the box. The box is modelled as a particle. Find (a) the acceleration of the box, (5) (b) the distance the box moves in the first 2 seconds. (2)",
            steps: [
              ["(a) $R = 6g = 58.8$", "B1", "No vertical acceleration"],
              ["$F = 0.25 \\times 58.8 = 14.7$", "M1", "Moving, so $F = \\mu R$; note 30 > 14.7"],
              ["$30 - 14.7 = 6a$", "M1 A1", ""],
              ["$a = 2.6$ m s$^{-2}$", "A1", "2.6 or 2.55"],
              ["(b) $s = \\frac{1}{2} \\times 2.55 \\times 2^2$", "M1", "From rest"],
              ["$= 5.1$ m", "A1", ""]] },
          { v: "C", t: "Falling through a liquid", m: 5,
            q: "A stone of mass 0.5 kg is released from rest at the surface of a lake and sinks vertically. The total upward force on the stone has constant magnitude 1.9 N. (a) Find the acceleration of the stone. (3) (b) Find the speed of the stone when it is 3 m below the surface. (2)",
            steps: [
              ["(a) $0.5g - 1.9 = 0.5a$", "M1 A1", "Down positive; weight 4.9 N"],
              ["$a = 6.0$ m s$^{-2}$", "A1", "Accept 6"],
              ["(b) $v^2 = 0 + 2 \\times 6 \\times 3$", "M1", ""],
              ["$v = 6.0$ m s$^{-1}$", "A1", "Accept 6"]] },
          { v: "D", t: "Two stages: pulled, then released", m: 8,
            q: "A sledge of mass 30 kg is at rest on horizontal snow. It is pulled by a horizontal rope with a constant tension of 80 N for 6 seconds. The rope is then released. Throughout the motion there is a constant resistance of magnitude 35 N. (a) Find the speed of the sledge when the rope is released. (4) (b) Find the total distance the sledge moves. (4)",
            steps: [
              ["(a) $80 - 35 = 30a$", "M1", ""],
              ["$a = 1.5$", "A1", ""],
              ["$v = 1.5 \\times 6$", "M1", ""],
              ["$= 9$ m s$^{-1}$", "A1", ""],
              ["(b) While pulled: $\\frac{1}{2} \\times 1.5 \\times 6^2 = 27$ m", "B1", ""],
              ["After release: $-35 = 30a$, $a = -\\frac{7}{6}$", "M1", "A new acceleration"],
              ["$0 = 9^2 - 2 \\times \\frac{7}{6}s$, so $s = 34.7\\ldots$", "M1", ""],
              ["Total 61.7 m", "A1", "awrt 62"]] }
        ] },
      { id: "m.newton-resolve", title: "$F = ma$ with a force or a slope at an angle", match: "incline|handle|rope",
        rules: [
          "Resolve along the direction of motion and at right angles to it. $F = ma$ goes along the motion; at right angles the forces balance.",
          "On a slope at angle $\\alpha$: weight has a part $mg\\sin\\alpha$ down the slope and a part $mg\\cos\\alpha$ into it.",
          "A force $P$ at angle $\\theta$ to the motion: part $P\\cos\\theta$ along it, part $P\\sin\\theta$ at right angles.",
          "On a smooth slope the acceleration is $g\\sin\\alpha$ down the slope whether the particle is moving up or down."],
        traps: [
          {text: "Using the whole weight, or $mg\\cos\\alpha$, along the slope."},
          {text: "Including $R$ in the equation along the slope: $R$ is at right angles to it."},
          {text: "Two equal forces at the same angle: forgetting to double the forward part."}],
        variations: [
          { v: "A", t: "Pulled up a smooth slope", m: 6,
            q: "The figure shows a parcel of mass 8 kg being pulled up a line of greatest slope of a smooth plane inclined at 25° to the horizontal, by a force of magnitude 50 N parallel to the plane. Find (a) the acceleration of the parcel, (4) (b) the magnitude of the normal reaction between the parcel and the plane. (2)",
            fig: {w: 460, h: 250, items: [{poly: [[40, 230], [400, 230], [400, 62.1]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 230, 36, 0, 25], label: "25°", c: "accent3"}, {poly: [[204.5, 153.3], [249.9, 132.1], [236.3, 103.1], [191, 124.3]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [220.4, 128.2], t: "8 kg", c: "text", size: 11.5, b: true}, {vec: [[243.1, 117.6], [297.5, 92.3]], c: "accent", w: 2.2}, {text: [316.2, 86.8], t: "50 N", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["(a) Up the plane: $50 - 8g\\sin 25° = 8a$", "M1 A1 A1", "M1 for a resolved weight; A1 for each side", {w: 460, h: 262, items: [{poly: [[40, 230], [400, 230], [400, 62.1]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 230, 36, 0, 25], label: "25°", c: "accent3"}, {poly: [[204.5, 153.3], [249.9, 132.1], [236.3, 103.1], [191, 124.3]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [220.4, 128.2], t: "8 kg", c: "text", size: 11.5, b: true}, {vec: [[243.1, 117.6], [297.5, 92.3]], c: "accent", w: 2.2}, {text: [311.1, 86.8], t: "50", c: "accent", size: 12.5, b: true}, {vec: [[213.7, 113.7], [192.5, 68.4]], c: "text2", w: 2.2}, {text: [186.2, 56.6], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[227.2, 142.7], [227.2, 202.7]], c: "accent2", w: 2.2}, {text: [227.2, 215.7], t: "8g", c: "accent2", size: 12.5, b: true}, {vec: [[153.6, 150.5], [189.9, 133.6]], c: "muted", w: 1.6}, {text: [166.2, 130.3], t: "a", c: "muted", size: 12, i: true}], cap: "Along the slope the weight has a part $8g\\sin 25°$ down the plane."}],
              ["$a = 2.1$ m s$^{-2}$", "A1", "2.1 or 2.11"],
              ["(b) $R = 8g\\cos 25°$", "M1", "At right angles to the plane: no acceleration"],
              ["$= 71$ N", "A1", "71 or 71.1"]] },
          { v: "B", t: "Pulled along the level by an angled handle", m: 6,
            q: "The figure shows a trolley of mass 40 kg being pulled along horizontal ground by a force of 90 N acting at 30° above the horizontal. There is a constant resistance to motion of magnitude 25 N. Find (a) the acceleration of the trolley, (3) (b) the magnitude of the normal reaction of the ground on the trolley. (3)",
            fig: {w: 500, h: 180, items: [{line: [[20, 150], [480, 150]], c: "text2", w: 2}, {poly: [[200, 150], [290, 150], [290, 105], [200, 105]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [245, 128], t: "40 kg", c: "text", size: 11.5, b: true}, {vec: [[290, 128], [363.6, 85.5]], c: "accent", w: 2.2}, {text: [381.3, 79], t: "90 N", c: "accent", size: 12.5, b: true}, {line: [[290, 128], [375, 128]], c: "muted", dash: true, w: 1}, {arc: [290, 128, 50, 0, 30], label: "30°", c: "accent3"}]},
            steps: [
              ["(a) $90\\cos 30° - 25 = 40a$", "M1 A1", "Only the horizontal part moves it"],
              ["$a = 1.32$ m s$^{-2}$", "A1", "awrt 1.3"],
              ["(b) $R + 90\\sin 30° = 40g$", "M1 A1", "The pull lifts a little"],
              ["$R = 350$ N", "A1", "350 or 347"]] },
          { v: "C", t: "Projected up a smooth slope", m: 7,
            q: "A particle is projected with speed 7 m s$^{-1}$ up a line of greatest slope of a smooth plane inclined at an angle $\\alpha$ to the horizontal, where $\\sin\\alpha = \\frac{1}{4}$. (a) Find the acceleration of the particle, stating its direction. (3) (b) Find the distance it moves up the plane before it comes to rest. (2) (c) Find the time from when it is projected until it returns to its starting point. (2)",
            steps: [
              ["(a) Up the plane: $-mg\\sin\\alpha = ma$", "M1", "No forward force acts after projection"],
              ["$a = -\\frac{9.8}{4}$, magnitude 2.45 m s$^{-2}$", "A1", "Accept 2.5; the mass cancels"],
              ["Down the plane", "B1", ""],
              ["(b) $0 = 7^2 - 2 \\times 2.45s$", "M1", ""],
              ["$s = 10$ m", "A1", ""],
              ["(c) $0 = 7t - \\frac{1}{2} \\times 2.45t^2$", "M1", "Same acceleration up and down, as the plane is smooth"],
              ["$t = 5.7$ s", "A1", "5.7 or 5.71"]] },
          { v: "D", t: "Two ropes at equal angles", m: 4,
            q: "A barge of mass 25 tonnes is pulled along a straight canal by two horizontal ropes. Each rope has tension 4000 N and makes an angle of 15° with the direction of motion, one on each side, as shown in the figure. The resistance of the water has magnitude 3500 N. Find the acceleration of the barge.",
            fig: {w: 480, h: 190, items: [{poly: [[85, 75], [190, 75], [215, 100], [190, 125], [85, 125]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [143, 100], t: "barge", c: "text", size: 12, b: true}, {vec: [[215, 100], [340.6, 66.4]], c: "accent", w: 2.2}, {text: [366.6, 63], t: "4000 N", c: "accent", size: 12.5, b: true}, {vec: [[215, 100], [340.6, 133.6]], c: "accent", w: 2.2}, {text: [366.6, 137], t: "4000 N", c: "accent", size: 12.5, b: true}, {line: [[215, 100], [400, 100]], c: "muted", dash: true, w: 1}, {arc: [215, 100, 95, 0, 15], label: "15°", c: "accent3"}, {arc: [215, 100, 70, -15, 0], label: "15°", c: "accent3"}, {vec: [[85, 100], [55, 100]], c: "accent", w: 2.2}, {text: [33.8, 100], t: "3500", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["Forward pull: $2 \\times 4000\\cos 15°$", "M1 A1", "The sideways parts cancel"],
              ["$2 \\times 4000\\cos 15° - 3500 = 25\\,000a$", "M1", "Mass in kilograms"],
              ["$a = 0.169$ m s$^{-2}$", "A1", "awrt 0.17"]] }
        ] },
      { id: "m.newton-vector", title: "$\\mathbf{F} = m\\mathbf{a}$ in $\\mathbf{i}$ and $\\mathbf{j}$", match: "\\|F\\||velocity; bearing|two i-j",
        rules: [
          "Add ALL the forces first: $\\mathbf{F}_1 + \\mathbf{F}_2 + \\ldots = m\\mathbf{a}$. Then divide each component by $m$.",
          "With $\\mathbf{a}$ constant, use $\\mathbf{v} = \\mathbf{u} + \\mathbf{a}t$ and $\\mathbf{r} = \\mathbf{r}_0 + \\mathbf{u}t + \\frac{1}{2}\\mathbf{a}t^2$.",
          "\"Magnitude of the acceleration\" means Pythagoras on $\\mathbf{a}$; with an unknown inside, square both sides.",
          "The acceleration is in the direction of the resultant force. The velocity need not be."],
        traps: [
          {text: "Finding the magnitude of each force and adding these."},
          {text: "Taking the direction of the force as the direction of motion when the particle already has a velocity."},
          {text: "Losing the second value when $(p + 1)^2 = 16$."}],
        variations: [
          { v: "A", t: "Force, acceleration, then velocity", m: 6,
            q: "A particle $P$ of mass 4 kg moves under the action of a single constant force $\\mathbf{F} = (10\\mathbf{i} - 24\\mathbf{j})$ N. (a) Find the magnitude of the acceleration of $P$. (3) At time $t = 0$ the velocity of $P$ is $(-3\\mathbf{i} + 8\\mathbf{j})$ m s$^{-1}$. (b) Find the speed of $P$ when $t = 2$ seconds. (3)",
            steps: [
              ["(a) $\\mathbf{a} = \\frac{1}{4}(10\\mathbf{i} - 24\\mathbf{j}) = 2.5\\mathbf{i} - 6\\mathbf{j}$", "M1", "$\\mathbf{F} = m\\mathbf{a}$"],
              ["$\\sqrt{2.5^2 + 6^2}$", "M1", "Or $|\\mathbf{F}| = 26$, then $26 \\div 4$"],
              ["$= 6.5$ m s$^{-2}$", "A1", ""],
              ["(b) $\\mathbf{v} = (-3\\mathbf{i} + 8\\mathbf{j}) + 2(2.5\\mathbf{i} - 6\\mathbf{j})$", "M1", ""],
              ["$= 2\\mathbf{i} - 4\\mathbf{j}$", "A1", ""],
              ["Speed $\\sqrt{20} = 4.47$ m s$^{-1}$", "A1", "awrt 4.5, or $2\\sqrt{5}$"]] },
          { v: "B", t: "An unknown in a force", m: 5,
            q: "Two forces, $(p\\mathbf{i} - 4\\mathbf{j})$ N and $(\\mathbf{i} + 7\\mathbf{j})$ N, where $p$ is a constant, act on a particle of mass 2.5 kg. No other force acts on the particle. The magnitude of the acceleration of the particle is 2 m s$^{-2}$. Find the two possible values of $p$.",
            steps: [
              ["Resultant $= (p + 1)\\mathbf{i} + 3\\mathbf{j}$", "B1", ""],
              ["$|\\mathbf{F}| = 2.5 \\times 2 = 5$", "M1", "$|\\mathbf{F}| = m|\\mathbf{a}|$"],
              ["$(p + 1)^2 + 3^2 = 5^2$", "M1", ""],
              ["$p + 1 = \\pm 4$", "A1", "Both square roots"],
              ["$p = 3$ or $p = -5$", "A1", ""]] },
          { v: "C", t: "From two velocities back to the force", m: 5,
            q: "A particle of mass 1.5 kg moves under the action of a constant force $\\mathbf{F}$ newtons. In 6 seconds its velocity changes from $(\\mathbf{i} - 2\\mathbf{j})$ m s$^{-1}$ to $(13\\mathbf{i} + 7\\mathbf{j})$ m s$^{-1}$. Find (a) $\\mathbf{F}$, (3) (b) the magnitude of $\\mathbf{F}$. (2)",
            steps: [
              ["(a) $\\mathbf{a} = \\frac{(13\\mathbf{i} + 7\\mathbf{j}) - (\\mathbf{i} - 2\\mathbf{j})}{6}$", "M1", ""],
              ["$= 2\\mathbf{i} + 1.5\\mathbf{j}$", "A1", ""],
              ["$\\mathbf{F} = 1.5\\mathbf{a} = 3\\mathbf{i} + 2.25\\mathbf{j}$", "A1ft", "Their $\\mathbf{a}$"],
              ["(b) $\\sqrt{3^2 + 2.25^2}$", "M1", ""],
              ["$= 3.75$ N", "A1", ""]] }
        ] }
    ],
    practice: [
      [1, 3, "A runner of mass 60 kg starts a race along a straight horizontal track. The forward force of the ground on her has magnitude 90 N, and the total resistance to her motion has magnitude 36 N. Find her acceleration.",
        ["M1: $90 - 36 = 60a$, with all three terms", "A1: correct equation", "A1: 0.9 m s$^{-2}$"], {arch: "m.newton-line"}],
      [1, 3, "A particle of mass 0.2 kg moves under the action of a single force $(3\\mathbf{i} - 0.8\\mathbf{j})$ N. Find the magnitude of the acceleration of the particle.",
        ["M1: $\\mathbf{a} = 15\\mathbf{i} - 4\\mathbf{j}$", "M1: $\\sqrt{15^2 + 4^2}$", "A1: 15.5 m s$^{-2}$ (awrt), or $\\sqrt{241}$"], {arch: "m.newton-vector"}],
      [2, 8, "A skier of mass 65 kg starts from rest and moves straight down a slope inclined at 12° to the horizontal. The total resistance to her motion has constant magnitude 40 N.", [], { parts: [
        [3, "Find the acceleration of the skier.", ["M1: $65g\\sin 12° - 40 = 65a$", "A1: correct equation", "A1: 1.4 m s$^{-2}$ (1.4 or 1.42)"]],
        [2, "The slope is 80 m long. Find her speed at the bottom.", ["M1: $v^2 = 2 \\times 1.42\\ldots \\times 80$", "A1: 15 m s$^{-1}$ (15 or 15.1)"]],
        [3, "At the bottom she moves onto horizontal snow with no change in speed. The resistance is unchanged. Find how far she moves along the horizontal snow before she stops.", ["M1: $-40 = 65a$", "M1: $0 = 15.1^2 - 2 \\times \\frac{40}{65}s$", "A1: 180 m or 185 m (awrt)"]]],
        arch: "m.newton-resolve"}],
      [2, 7, "A car of mass 1100 kg is moving at 26 m s$^{-1}$ along a straight horizontal road when the driver sees a hazard. She takes 0.8 seconds to react, during which the speed does not change, and then applies the brakes. The constant braking force is 4100 N and the constant resistance to motion is 300 N.", [], { parts: [
        [3, "Find the deceleration of the car while the brakes are applied.", ["M1: $4100 + 300 = 1100a$", "A1: correct equation, both forces backwards", "A1: 4 m s$^{-2}$"]],
        [4, "Find the total distance the car travels from the moment the driver sees the hazard until the car stops.", ["B1: $26 \\times 0.8 = 20.8$ m", "M1: $0 = 26^2 - 2 \\times 4s$", "A1: 84.5 m", "A1: 105 m (awrt)"]]],
        arch: "m.newton-line"}],
      [2, 6, "A particle $P$ of mass 0.5 kg starts from rest at the origin $O$ and moves under the action of a constant force $(1.5\\mathbf{i} - 2\\mathbf{j})$ N.", [], { parts: [
        [4, "Find the time when $P$ is 40 m from $O$.", ["M1: $\\mathbf{a} = 3\\mathbf{i} - 4\\mathbf{j}$", "A1: $|\\mathbf{a}| = 5$", "M1: $40 = \\frac{1}{2} \\times 5t^2$ (motion in a straight line from rest)", "A1: $t = 4$ s"]],
        [2, "Find the velocity of $P$ at this time.", ["M1: $\\mathbf{v} = 4(3\\mathbf{i} - 4\\mathbf{j})$", "A1: $(12\\mathbf{i} - 16\\mathbf{j})$ m s$^{-1}$"]]],
        arch: "m.newton-vector"}],
      [3, 8, "The figure shows a crate of mass 15 kg on a smooth horizontal floor. It is pulled by a rope with tension $P$ newtons at an angle $\\alpha$ above the horizontal, where $\\tan\\alpha = \\frac{3}{4}$.", [], { parts: [
        [4, "Given that $P = 100$, find the acceleration of the crate and the magnitude of the normal reaction of the floor on it.", ["M1: $100 \\times \\frac{4}{5} = 15a$", "A1: 5.3 m s$^{-2}$ (5.3 or 5.33)", "M1: $R + 100 \\times \\frac{3}{5} = 15g$", "A1: 87 N"]],
        [4, "Find the greatest possible acceleration of the crate if it is to stay in contact with the floor.", ["M1: about to leave the floor, so $R = 0$", "A1: $\\frac{3}{5}P = 15g$, $P = 245$", "M1: $\\frac{4}{5} \\times 245 = 15a$", "A1: 13 m s$^{-2}$ (13 or 13.1)"]]],
        arch: "m.newton-resolve", fig: {w: 500, h: 195, items: [{line: [[20, 170], [480, 170]], c: "text2", w: 2}, {poly: [[200, 170], [280, 170], [280, 125], [200, 125]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [240, 148], t: "15 kg", c: "text", size: 11.5, b: true}, {vec: [[280, 148], [352, 94]], c: "accent", w: 2.2}, {text: [364, 86.2], t: "P", c: "accent", size: 12.5, b: true}, {line: [[280, 148], [355, 148]], c: "muted", dash: true, w: 1}, {arc: [280, 148, 40, 0, 36.9], label: "α", c: "accent3"}]}}],
      [3, 10, "A ball of mass 0.3 kg is thrown vertically upwards from ground level with speed 18 m s$^{-1}$. Air resistance on the ball is modelled as a constant force of magnitude 0.6 N, which always opposes the motion.", [], { parts: [
        [4, "Find the greatest height reached by the ball.", ["M1: up: $-(0.3g + 0.6) = 0.3a$", "A1: $a = -11.8$", "M1: $0 = 18^2 - 2 \\times 11.8s$", "A1: 14 m (14 or 13.7)"]],
        [4, "Find the speed of the ball when it returns to the ground.", ["M1: down: $0.3g - 0.6 = 0.3a$", "A1: $a = 7.8$", "M1: $v^2 = 2 \\times 7.8 \\times 13.7\\ldots$", "A1: 15 m s$^{-1}$ (15 or 14.6)"]],
        [2, "Without further calculation, state with a reason whether the ball takes longer to go up or to come down.", ["B1: longer to come down", "B1: the distance is the same, but the average speed is smaller on the way down (the final speed is less than 18 m s$^{-1}$)"]]],
        arch: "m.newton-line"}]
    ]
  };

  /* ================= M8.3 Weight and gravity ================= */
  L["M8.3"] = {
    archetypes: [
      { id: "m.weight", title: "Mass, weight and the value of $g$", match: "weight|gravity",
        rules: [
          "Weight is a force: $W = mg$, in newtons, always vertically downwards. Mass is in kilograms and is the same everywhere.",
          "On another planet or on the Moon, use the value of $g$ given there. Only the weight changes.",
          "To find $g$ from a dropped object: $s = \\frac{1}{2}gt^2$, so $g = \\frac{2s}{t^2}$.",
          "With $g = 9.8$ give 2 or 3 significant figures. If the question tells you to use $g = 10$, give 1 or 2."],
        traps: [
          {text: "Writing a mass of 5 kg as a force of 5 N."},
          {text: "Changing the mass when an object is taken to the Moon."},
          {text: "Giving an answer such as 706.32 N: $g = 9.8$ is only correct to 2 significant figures."}],
        variations: [
          { v: "A", t: "The same object on two planets", m: 4,
            q: "A robot vehicle has mass 900 kg. (a) Find its weight on Earth. (1) (b) On Mars the acceleration due to gravity is 3.7 m s$^{-2}$. Find its weight on Mars. (1) (c) A student says, \"The mass of the vehicle is smaller on Mars.\" Explain whether the student is correct. (2)",
            steps: [
              ["(a) $900 \\times 9.8 = 8820$ N", "B1", "Accept 8800"],
              ["(b) $900 \\times 3.7 = 3330$ N", "B1", "Accept 3300"],
              ["(c) Not correct: mass is the amount of matter, which does not change", "B1", ""],
              ["The weight is smaller, because $W = mg$ and $g$ is smaller on Mars", "B1", ""]] },
          { v: "B", t: "Find the mass, then the local gravity", m: 3,
            q: "The weight of a hammer is 34.3 N on Earth. On another planet its weight is 13.3 N. Find the acceleration due to gravity on the other planet.",
            steps: [
              ["$m = \\frac{34.3}{9.8} = 3.5$ kg", "B1", "The mass links the two planets"],
              ["$13.3 = 3.5g'$", "M1", "The same mass"],
              ["$g' = 3.8$ m s$^{-2}$", "A1", ""]],
            methods: [
              {name: "Find the mass first", when: "Clear, and the mass is often asked for next", lines: [["$m = 3.5$", "B1"], ["$g' = \\frac{13.3}{3.5}$", "M1 A1"]], rec: true},
              {name: "Use a ratio", when: "Fast when only $g'$ is wanted", lines: [["$\\frac{g'}{9.8} = \\frac{13.3}{34.3}$", "M1 A1"], ["$g' = 3.8$", "A1"]]}] },
          { v: "C", t: "Estimate g from an experiment", m: 5,
            q: "In an experiment a small steel ball is released from rest and falls 2.0 m to the floor in 0.64 seconds. (a) Use these results to estimate the acceleration due to gravity. (3) (b) The experiment is repeated with a table-tennis ball. State, with a reason, how you would expect the estimate to change. (2)",
            steps: [
              ["(a) $2.0 = \\frac{1}{2}g \\times 0.64^2$", "M1 A1", "From rest with constant acceleration"],
              ["$g = 9.8$ m s$^{-2}$", "A1", "awrt 9.8"],
              ["(b) A smaller estimate", "B1", ""],
              ["Air resistance is large compared with the weight of a light ball, so its acceleration is less than $g$ and it takes longer to fall", "B1", ""]] }
        ] },
      { id: "m.vertical-force", title: "Lifts, ropes and other vertical motion", match: "lift|bucket|balloon|vertical|scales",
        rules: [
          "Up, or down: pick the direction of the ACCELERATION as positive. Then $F = ma$ with every vertical force in it.",
          "Accelerating upwards: the upward force is greater than the weight. Accelerating downwards: it is less.",
          "Moving up and slowing down is a DOWNWARD acceleration.",
          "For a person or box in a lift there are two equations to choose from: the whole system (tension, total weight) or the person alone ($R$, own weight).",
          "Scales show the normal reaction $R$, not the weight."],
        traps: [
          {text: "Deciding the sign of $a$ from the direction of motion instead of from whether the speed goes up or down."},
          {text: "Putting the tension of the cable in the equation for the person: the cable does not touch the person."},
          {text: "An object released from a rising balloon starts with the upward velocity of the balloon, not from rest."}],
        variations: [
          { v: "A", t: "Scales in a lift", m: 5,
            q: "A person of mass 55 kg stands on scales on the floor of a lift. The scales show that the force of the person on the scales is 484 N. (a) Find the magnitude of the acceleration of the lift and state its direction. (3) (b) Describe the two possible motions of the lift at this moment. (2)",
            steps: [
              ["(a) $55g - 484 = 55a$", "M1 A1", "$55g = 539 > 484$, so the acceleration is downwards", {w: 220, h: 210, items: [{poly: [[75, 78], [145, 78], [145, 130], [75, 130]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [110, 104], t: "55 kg", c: "text", size: 11.5, b: true}, {vec: [[110, 78], [110, 36]], c: "accent", w: 2.2}, {text: [110, 23], t: "484 N", c: "accent", size: 12.5, b: true}, {vec: [[110, 130], [110, 172]], c: "accent2", w: 2.2}, {text: [110, 185], t: "55g", c: "accent2", size: 12.5, b: true}]}],
              ["1.0 m s$^{-2}$ downwards", "A1", "Accept 1; direction needed"],
              ["(b) Moving down with increasing speed", "B1", ""],
              ["Moving up with decreasing speed", "B1", "Both have a downward acceleration"]] },
          { v: "B", t: "A lift and the crate inside it", m: 7,
            q: "The figure shows a crate of mass 180 kg on the floor of a lift of mass 620 kg. The lift is raised by a vertical cable. (a) When the lift accelerates upwards at 0.75 m s$^{-2}$, find the tension in the cable and the normal reaction between the crate and the floor of the lift. (5) (b) Later the lift is still moving upwards but slows down at 0.5 m s$^{-2}$. Find the tension in the cable now. (2)",
            fig: {w: 300, h: 190, items: [{line: [[150, 20], [150, 60]], c: "text2", w: 2}, {poly: [[90, 60], [210, 60], [210, 170], [90, 170]], fill: "muted", alpha: 0.08, c: "text2", w: 1.6}, {poly: [[125, 130], [175, 130], [175, 170], [125, 170]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [150, 150], t: "180 kg", c: "text", size: 11.5, b: true}, {text: [150, 82], t: "lift 620 kg", c: "text2", size: 11}]},
            steps: [
              ["(a) Whole lift: $T - 800g = 800 \\times 0.75$", "M1 A1", "Total mass 800 kg; $R$ is internal", {w: 420, h: 220, items: [{poly: [[40, 70], [160, 70], [160, 140], [40, 140]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {text: [100, 105], t: "lift + crate", c: "text", size: 11.5, b: true}, {vec: [[100, 70], [100, 30]], c: "accent", w: 2.2}, {text: [100, 17], t: "T", c: "accent", size: 12.5, b: true}, {vec: [[100, 140], [100, 180]], c: "accent2", w: 2.2}, {text: [100, 193], t: "800g", c: "accent2", size: 12.5, b: true}, {vec: [[185, 122], [185, 86]], c: "muted", w: 1.6}, {text: [172, 104], t: "a", c: "muted", size: 12, i: true}, {poly: [[280, 90], [330, 90], [330, 130], [280, 130]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [305, 110], t: "crate", c: "text", size: 11.5, b: true}, {vec: [[305, 90], [305, 50]], c: "text2", w: 2.2}, {text: [305, 37], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[305, 130], [305, 170]], c: "accent2", w: 2.2}, {text: [305, 183], t: "180g", c: "accent2", size: 12.5, b: true}, {vec: [[360, 128], [360, 92]], c: "muted", w: 1.6}, {text: [347, 110], t: "a", c: "muted", size: 12, i: true}], cap: "One diagram for the whole lift, one for the crate alone."}],
              ["$T = 8440$ N", "A1", "Accept 8400"],
              ["Crate: $R - 180g = 180 \\times 0.75$", "M1", "Only the crate"],
              ["$R = 1900$ N", "A1", "1900 or 1899"],
              ["(b) $T - 800g = 800 \\times (-0.5)$", "M1", "Slowing down on the way up: downward acceleration"],
              ["$T = 7440$ N", "A1", "Accept 7400"]] },
          { v: "C", t: "The greatest safe acceleration", m: 6,
            q: "A load of mass 130 kg is raised from rest by a vertical rope. The rope breaks if its tension is greater than 1500 N. (a) Find the greatest possible upward acceleration of the load. (3) (b) Find the least time in which the load can be raised 10 m, assuming that it does not have to stop at the top. (3)",
            steps: [
              ["(a) $1500 - 130g = 130a$", "M1 A1", "Use the greatest tension"],
              ["$a = 1.7$ m s$^{-2}$", "A1", "1.7 or 1.74"],
              ["(b) $10 = \\frac{1}{2} \\times 1.738\\ldots t^2$", "M1 A1ft", "Unrounded value of $a$"],
              ["$t = 3.4$ s", "A1", "3.4 or 3.39"]] },
          { v: "D", t: "Slowing down in water", m: 5,
            q: "A diver of mass 70 kg enters the water moving vertically downwards with speed 12 m s$^{-1}$. The total upward force of the water on her has constant magnitude 1106 N. (a) Find the magnitude of her deceleration. (3) (b) Find the greatest depth she reaches. (2)",
            steps: [
              ["(a) $1106 - 70g = 70a$", "M1 A1", "Up positive: the acceleration is upwards"],
              ["6.0 m s$^{-2}$", "A1", "Accept 6"],
              ["(b) $0 = 12^2 - 2 \\times 6s$", "M1", ""],
              ["$s = 12$ m", "A1", ""]],
            trap: "$1106 = 70a$ leaves out the weight, which still acts in the water." }
        ] }
    ],
    practice: [
      [1, 2, "A camera has mass 2.5 kg. Find its weight on Earth and its weight on the Moon, where the acceleration due to gravity is 1.62 m s$^{-2}$.",
        ["B1: 25 N (25 or 24.5)", "B1: 4.05 N (4.05 or 4.1)"], {arch: "m.weight"}],
      [1, 3, "A bucket of total mass 12 kg is raised vertically by a light rope with acceleration 0.3 m s$^{-2}$. Find the tension in the rope.",
        ["M1: $T - 12g = 12 \\times 0.3$", "A1: correct equation", "A1: 120 N (120 or 121)"], {arch: "m.vertical-force"}],
      [2, 5, "A passenger of mass 64 kg stands in a lift. Find the magnitude of the force of the floor of the lift on the passenger when the lift is moving", [], { parts: [
        [2, "upwards with acceleration 1.2 m s$^{-2}$,", ["M1: $R - 64g = 64 \\times 1.2$", "A1: 700 N (700 or 704)"]],
        [1, "downwards at a constant speed of 3 m s$^{-1}$,", ["B1: 630 N (630 or 627)"]],
        [2, "upwards while slowing down at 1.6 m s$^{-2}$.", ["M1: $R - 64g = -64 \\times 1.6$", "A1: 520 N (520 or 525)"]]],
        arch: "m.vertical-force"}],
      [2, 6, "A hot-air balloon of total mass 300 kg rises vertically. The upward force of the air on the balloon has constant magnitude 3150 N. Air resistance is ignored.", [], { parts: [
        [3, "Find the acceleration of the balloon.", ["M1: $3150 - 300g = 300a$", "A1: correct equation", "A1: 0.70 m s$^{-2}$ (accept 0.7)"]],
        [3, "Find the mass of sand that must be released to increase the acceleration to 1.2 m s$^{-2}$.", ["M1: $3150 - mg = 1.2m$", "A1: $m = 286.3\\ldots$", "A1: 14 kg (14 or 13.6)"]]],
        arch: "m.vertical-force"}],
      [2, 7, "A parcel of mass 5 kg is dropped from rest from a drone and falls 20 m vertically to the ground in 2.2 seconds. Its acceleration is modelled as constant.", [], { parts: [
        [2, "Find the acceleration of the parcel.", ["M1: $20 = \\frac{1}{2}a \\times 2.2^2$", "A1: 8.26 m s$^{-2}$ (awrt 8.3)"]],
        [3, "Find the magnitude of the air resistance on the parcel, modelled as a constant force.", ["M1: $5g - F = 5 \\times 8.26\\ldots$", "A1: correct equation", "A1: 7.7 N (7.7 or 7.68)"]],
        [2, "State one way in which the model of a constant air resistance is not realistic, and how the force really changes.", ["B1: air resistance depends on the speed of the parcel", "B1: it is zero at the start and increases as the parcel speeds up"]]],
        arch: "m.vertical-force"}],
      [3, 8, "The figure shows the speed–time graph of a lift moving vertically upwards. The total mass of the lift and its load is 500 kg, and it is raised by a single vertical cable.", [], { parts: [
        [6, "Find the tension in the cable during each of the three stages of the motion.", ["M1: first stage $a = 1.5$, so $T - 500g = 500 \\times 1.5$", "A1: 5650 N (accept 5700)", "B1: second stage 4900 N", "M1: third stage $a = -2$, so $T - 500g = -500 \\times 2$", "A1: correct equation", "A1: 3900 N"]],
        [2, "Find the total height the lift rises.", ["M1: complete area: $\\frac{1}{2}(11.5 + 8) \\times 3$", "A1: 29.25 m (accept 29.3)"]]],
        arch: "m.vertical-force", fig: {x: [0, 12.65], y: [0, 3.75], w: 480, h: 210, axes: {x: "t (s)", y: "v (m s⁻¹)", xt: [2, 10, 11.5], yt: [3]}, items: [{line: [[0, 0], [2, 3]], c: "accent", w: 2.4}, {line: [[2, 3], [10, 3]], c: "accent", w: 2.4}, {line: [[10, 3], [11.5, 0]], c: "accent", w: 2.4}]}}],
      [3, 10, "A balloon of total mass 250 kg, including a sandbag of mass 8 kg, rises vertically at a constant speed of 5 m s$^{-1}$. When the balloon is 60 m above the ground the sandbag is released. The upward force of the air on the balloon does not change, and the sandbag moves freely under gravity.", [], { parts: [
        [4, "Find the time the sandbag takes to reach the ground.", ["B1: initial velocity 5 m s$^{-1}$ upwards", "M1: $-60 = 5t - 4.9t^2$", "M1: solves the quadratic", "A1: 4.0 s (4.0 or 4.05)"]],
        [2, "Find the speed of the sandbag as it hits the ground.", ["M1: $v^2 = 5^2 + 2 \\times 9.8 \\times 60$", "A1: 35 m s$^{-1}$ (35 or 34.7)"]],
        [4, "Find the acceleration of the balloon immediately after the sandbag is released.", ["B1: upward force $= 250g$, because the speed was constant", "M1: $250g - 242g = 242a$", "A1: correct equation", "A1: 0.32 m s$^{-2}$ (0.32 or 0.324)"]]],
        arch: "m.vertical-force"}]
    ]
  };

  /* ================= M8.4 Newton's third law, pulleys and connected particles ================= */
  L["M8.4"] = {
    archetypes: [
      { id: "m.pulleys",
        rules: [
          "Draw each particle with its own forces. Write one $F = ma$ for each, in the direction that particle moves.",
          "Light inextensible string over a smooth pulley: the same tension $T$ on both sides and the same size of acceleration.",
          "Add the two equations to remove $T$; then put $a$ back to find $T$.",
          "When a particle hits the ground the string goes slack: $T = 0$, a NEW acceleration for the other particle, starting at the speed it had.",
          "The force on the pulley is the resultant of the two tensions: $2T$ if the strings are parallel, $2T\\cos\\frac{\\theta}{2}$ if they are at an angle $\\theta$ to each other."],
        traps: [
          {text: "Writing $T = mg$ for a hanging particle that is accelerating."},
          {text: "Using the weight of a particle on a table in the equation along the table."},
          {text: "Keeping the old acceleration after the string goes slack."},
          {text: "\"Inextensible\" gives equal accelerations; \"smooth pulley\" and \"light string\" give equal tensions. Do not mix the reasons."}],
        variations: [
          { v: "A", t: "Both particles hanging, then one lands", m: 10,
            q: "Two particles $P$ and $Q$, of mass 3 kg and 5 kg, are attached to the ends of a light inextensible string. The string passes over a smooth fixed pulley and the particles hang at rest with the string taut, as shown in the figure. The system is released from rest with $Q$ 0.8 m above the ground. In the motion that follows $P$ does not reach the pulley. Find (a) the acceleration of the particles, (4) (b) the tension in the string, (1) (c) the force on the pulley, (1) (d) the greatest height above its starting point that $P$ reaches. (4)",
            fig: {w: 300, h: 180, items: [{line: [[60, 20], [240, 20]], c: "text2", w: 2}, {line: [[150, 20], [150, 56]], c: "text2", w: 2}, {circle: [150, 56, 28], c: "text2", w: 1.8}, {line: [[122, 56], [122, 130]], c: "text2", w: 2}, {line: [[178, 56], [178, 130]], c: "text2", w: 2}, {poly: [[103, 130], [141, 130], [141, 166], [103, 166]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [122, 148], t: "3 kg", c: "text", size: 11.5, b: true}, {poly: [[159, 130], [197, 130], [197, 166], [159, 166]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [178, 148], t: "5 kg", c: "text", size: 11.5, b: true}]},
            steps: [
              ["(a) $P$: $T - 3g = 3a$", "M1", "Equation of motion for one particle; $P$ moves up", {w: 300, h: 235, items: [{line: [[60, 20], [240, 20]], c: "text2", w: 2}, {line: [[150, 20], [150, 56]], c: "text2", w: 2}, {circle: [150, 56, 28], c: "text2", w: 1.8}, {line: [[122, 56], [122, 130]], c: "text2", w: 2}, {line: [[178, 56], [178, 130]], c: "text2", w: 2}, {poly: [[103, 130], [141, 130], [141, 166], [103, 166]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [122, 148], t: "3", c: "text", size: 11.5, b: true}, {poly: [[159, 130], [197, 130], [197, 166], [159, 166]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [178, 148], t: "5", c: "text", size: 11.5, b: true}, {vec: [[122, 130], [122, 96]], c: "accent", w: 2.2}, {text: [107, 106], t: "T", c: "accent", size: 12, b: true}, {vec: [[178, 130], [178, 96]], c: "accent", w: 2.2}, {text: [193, 106], t: "T", c: "accent", size: 12, b: true}, {vec: [[122, 166], [122, 200]], c: "accent2", w: 2.2}, {text: [122, 213], t: "3g", c: "accent2", size: 12.5, b: true}, {vec: [[178, 166], [178, 200]], c: "accent2", w: 2.2}, {text: [178, 213], t: "5g", c: "accent2", size: 12.5, b: true}, {vec: [[78, 134], [78, 100]], c: "muted", w: 1.6}, {text: [65, 117], t: "a", c: "muted", size: 12, i: true}, {vec: [[222, 164], [222, 198]], c: "muted", w: 1.6}, {text: [235, 181], t: "a", c: "muted", size: 12, i: true}], cap: "$P$ rises and $Q$ falls with the same acceleration."}],
              ["$Q$: $5g - T = 5a$", "M1 A1", "$Q$ moves down; A1 for both equations correct"],
              ["Add, so that $T$ cancels: $2g = 8a$, $a = 2.5$ m s$^{-2}$", "A1", "2.5 or 2.45"],
              ["(b) $T = 3(9.8 + 2.45) = 37$ N", "B1ft", "37 or 36.8"],
              ["(c) $2T = 74$ N downwards", "B1ft", "74 or 73.5"],
              ["(d) When $Q$ lands: $v^2 = 2 \\times 2.45 \\times 0.8 = 3.92$", "M1", "Speed of both particles"],
              ["String slack, so for $P$: $0 = 3.92 - 2 \\times 9.8s$", "M1", "$P$ now moves freely under gravity"],
              ["$s = 0.2$", "A1", ""],
              ["$0.8 + 0.2 = 1.0$ m", "A1", "Add the two stages"]],
            trap: "The acceleration of $P$ after $Q$ lands is $g$, not 2.45." },
          { v: "B", t: "One particle on a rough table", m: 12,
            q: "A block $A$ of mass 4 kg rests on a rough horizontal table. It is attached to a light inextensible string that passes over a small smooth pulley at the edge of the table. A particle $B$ of mass 3 kg hangs from the other end, 1.26 m above the floor, as shown in the figure. The coefficient of friction between $A$ and the table is 0.3. The system is released from rest with the string taut. Find (a) the acceleration of $B$, (6) (b) the tension in the string, (1) (c) the total distance $A$ moves, given that it does not reach the pulley. (5)",
            fig: {w: 460, h: 245, items: [{poly: [[40, 110], [330, 110], [330, 230], [40, 230]], fill: "muted", alpha: 0.1, c: "text2", w: 1.6}, {circle: [344, 98, 14], c: "text2", w: 1.8}, {line: [[190, 84], [344, 84]], c: "text2", w: 2}, {line: [[358, 98], [358, 150]], c: "text2", w: 2}, {poly: [[120, 64], [190, 64], [190, 110], [120, 110]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [155, 87], t: "4 kg", c: "text", size: 11.5, b: true}, {poly: [[335, 150], [381, 150], [381, 188], [335, 188]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [358, 169], t: "3 kg", c: "text", size: 11.5, b: true}, {line: [[410, 190], [410, 230]], c: "muted", w: 1.2, arrow: "both"}, {text: [434, 210], t: "1.26 m", c: "text2", size: 11}]},
            steps: [
              ["(a) $A$: $R = 4g$, so $F = 0.3 \\times 4g = 11.76$", "B1 M1", "Moving, so $F = \\mu R$", {w: 460, h: 245, items: [{poly: [[40, 110], [330, 110], [330, 230], [40, 230]], fill: "muted", alpha: 0.1, c: "text2", w: 1.6}, {circle: [344, 98, 14], c: "text2", w: 1.8}, {line: [[190, 84], [344, 84]], c: "text2", w: 2}, {line: [[358, 98], [358, 150]], c: "text2", w: 2}, {poly: [[120, 64], [190, 64], [190, 110], [120, 110]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [155, 87], t: "4 kg", c: "text", size: 11.5, b: true}, {poly: [[335, 150], [381, 150], [381, 188], [335, 188]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [358, 169], t: "3 kg", c: "text", size: 11.5, b: true}, {vec: [[190, 84], [236, 84]], c: "accent", w: 2.2}, {text: [228, 71], t: "T", c: "accent", size: 12, b: true}, {vec: [[155, 64], [155, 28]], c: "text2", w: 2.2}, {text: [155, 15], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[155, 110], [155, 146]], c: "accent2", w: 2.2}, {text: [155, 159], t: "4g", c: "accent2", size: 12.5, b: true}, {vec: [[120, 96], [84, 96]], c: "danger", w: 2.2}, {text: [69, 96], t: "F", c: "danger", size: 12.5, b: true}, {vec: [[358, 150], [358, 114]], c: "accent", w: 2.2}, {text: [374, 128], t: "T", c: "accent", size: 12, b: true}, {vec: [[358, 188], [358, 222]], c: "accent2", w: 2.2}, {text: [358, 235], t: "3g", c: "accent2", size: 12.5, b: true}, {vec: [[205, 48], [249, 48]], c: "muted", w: 1.6}, {text: [227, 35], t: "a", c: "muted", size: 12, i: true}, {vec: [[402, 152], [402, 190]], c: "muted", w: 1.6}, {text: [415, 171], t: "a", c: "muted", size: 12, i: true}], cap: "The same $T$ on both; one equation for each."}],
              ["$A$: $T - 11.76 = 4a$", "M1", ""],
              ["$B$: $3g - T = 3a$", "M1 A1", "A1 for both equations correct"],
              ["$17.64 = 7a$, so $a = 2.5$ m s$^{-2}$", "A1", "2.5 or 2.52"],
              ["(b) $T = 3(9.8 - 2.52) = 22$ N", "B1ft", "22 or 21.8"],
              ["(c) $B$ lands: $v^2 = 2 \\times 2.52 \\times 1.26 = 6.3504$", "M1", "The speed of both, $v = 2.52$"],
              ["String slack: $-11.76 = 4a'$, $a' = -2.94$", "M1 A1", "Only friction acts along the table"],
              ["$0 = 6.3504 - 2 \\times 2.94s$, $s = 1.08$", "M1", "A second suvat equation, with the new acceleration"],
              ["$1.26 + 1.08 = 2.3$ m", "A1", "2.3 or 2.34"]] },
          { v: "C", t: "Over the top of a smooth slope", m: 8,
            q: "The figure shows a particle of mass 6 kg on a smooth plane inclined at 30° to the horizontal. It is attached to a light inextensible string that lies along a line of greatest slope, passes over a small smooth pulley at the top of the plane, and has a particle of mass 5 kg hanging vertically from its other end. The system is released from rest with the string taut. Find (a) the tension in the string, (5) (b) the magnitude and direction of the force exerted on the pulley by the string. (3)",
            fig: {w: 420, h: 250, items: [{poly: [[40, 230], [330, 230], [330, 62.6]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 230, 36, 0, 30], label: "30°", c: "accent3"}, {poly: [[147.1, 168.2], [193.9, 141.2], [177.9, 113.4], [131.1, 140.4]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [162.5, 140.8], t: "6 kg", c: "text", size: 11.5, b: true}, {line: [[330, 62.6], [343, 52.8]], c: "text2", w: 2}, {circle: [343, 52.8, 14], c: "text2", w: 1.8}, {line: [[185.9, 127.3], [336, 40.6]], c: "text2", w: 2}, {line: [[357, 52.8], [357, 175]], c: "text2", w: 2}, {poly: [[337, 175], [377, 175], [377, 211], [337, 211]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [357, 193], t: "5 kg", c: "text", size: 11.5, b: true}]},
            steps: [
              ["(a) 6 kg, up the plane: $T - 6g\\sin 30° = 6a$", "M1", "The weight is resolved", {w: 420, h: 270, items: [{poly: [[40, 230], [330, 230], [330, 62.6]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 230, 36, 0, 30], label: "30°", c: "accent3"}, {poly: [[147.1, 168.2], [193.9, 141.2], [177.9, 113.4], [131.1, 140.4]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [162.5, 140.8], t: "6 kg", c: "text", size: 11.5, b: true}, {line: [[330, 62.6], [343, 52.8]], c: "text2", w: 2}, {circle: [343, 52.8, 14], c: "text2", w: 1.8}, {line: [[185.9, 127.3], [336, 40.6]], c: "text2", w: 2}, {line: [[357, 52.8], [357, 175]], c: "text2", w: 2}, {poly: [[337, 175], [377, 175], [377, 211], [337, 211]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [357, 193], t: "5 kg", c: "text", size: 11.5, b: true}, {vec: [[185.9, 127.3], [224, 105.3]], c: "accent", w: 2.2}, {text: [200.2, 104], t: "T", c: "accent", size: 12, b: true}, {vec: [[154.5, 126.9], [134.5, 92.3]], c: "text2", w: 2.2}, {text: [127, 81], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[170.5, 154.7], [170.5, 204.7]], c: "accent2", w: 2.2}, {text: [170.5, 217.7], t: "6g", c: "accent2", size: 12.5, b: true}, {vec: [[357, 175], [357, 141]], c: "accent", w: 2.2}, {text: [371, 153], t: "T", c: "accent", size: 12, b: true}, {vec: [[357, 211], [357, 241]], c: "accent2", w: 2.2}, {text: [357, 254], t: "5g", c: "accent2", size: 12.5, b: true}]}],
              ["5 kg, down: $5g - T = 5a$", "M1 A1", "A1 for both equations correct"],
              ["$2g = 11a$, $a = 1.78\\ldots$", "A1", "Positive, so the 6 kg particle does move up"],
              ["$T = 5(9.8 - 1.78\\ldots) = 40$ N", "A1", "40 or 40.1"],
              ["(b) The strings are at $60°$ to each other, so the resultant is $2T\\cos 30°$", "M1", "Each string is 30° from the resultant", {w: 240, h: 185, items: [{circle: [120, 70, 30], c: "text2", w: 1.8}, {vec: [[105, 44.1], [44.4, 79.1]], c: "accent", w: 2.2}, {text: [31.4, 85.6], t: "T", c: "accent", size: 12.5, b: true}, {vec: [[150, 70], [150, 145]], c: "accent", w: 2.2}, {text: [150, 158], t: "T", c: "accent", size: 12.5, b: true}, {line: [[120, 70], [70, 156.6]], c: "muted", dash: true, w: 1.4}, {text: [56, 166], t: "2T cos 30°", c: "text2", size: 11.5}], cap: "The two pulls are 60° apart, so each is 30° from the resultant."}],
              ["$= 69$ N", "A1ft", "69 or 69.4"],
              ["At 30° to the downward vertical, towards the plane (it bisects the angle between the strings)", "B1", ""]] },
          { v: "D", t: "Masses in letters", m: 6,
            q: "Two particles of mass $3m$ and $km$, where $k > 3$, are attached to the ends of a light inextensible string that passes over a smooth fixed pulley. The particles hang vertically and are released from rest with the string taut. The acceleration of each particle has magnitude $\\frac{g}{7}$. Find (a) the tension in the string in terms of $m$ and $g$, (3) (b) the value of $k$. (3)",
            steps: [
              ["(a) $3m$ moves up: $T - 3mg = 3m \\times \\frac{g}{7}$", "M1 A1", "$k > 3$, so $km$ is heavier"],
              ["$T = \\frac{24mg}{7}$", "A1", ""],
              ["(b) $km$ moves down: $kmg - T = km \\times \\frac{g}{7}$", "M1 A1", ""],
              ["$\\frac{6k}{7} = \\frac{24}{7}$, so $k = 4$", "A1", "$mg$ cancels"]] }
        ] },
      { id: "m.towing",
        rules: [
          "Whole system first: the tension or thrust is internal and does not appear, so one equation gives $a$ or the driving force.",
          "Then ONE body alone, usually the one behind, to find the force in the coupling.",
          "Newton's third law: the bar pulls the trailer forwards and the car backwards with forces of equal size. They act on different bodies.",
          "Braking: if the coupling force comes out negative as a tension, it is a thrust.",
          "On a slope, each body also has its own $mg\\sin\\alpha$ down the slope."],
        traps: [
          {text: "Putting the driving force in the equation for the trailer."},
          {text: "Using the total mass with only one body's resistance."},
          {text: "Saying that action and reaction cancel. They act on different bodies, so they cannot cancel."}],
        variations: [
          { v: "A", t: "Speeding up, then braking", m: 10,
            q: "A car of mass 1500 kg tows a caravan of mass 900 kg along a straight horizontal road, using a light horizontal tow-bar, as shown in the figure. The resistances to motion have constant magnitudes 500 N on the car and 400 N on the caravan. The driving force of the car is 4200 N. (a) Find the acceleration of the car and the tension in the tow-bar. (5) Later the driving force is removed and the brakes of the car give a constant force of 5000 N. (b) Find the force in the tow-bar while the car is braking, and state whether it is a tension or a thrust. (5)",
            fig: {w: 500, h: 150, items: [{line: [[20, 120], [480, 120]], c: "text2", w: 2}, {poly: [[60, 120], [170, 120], [170, 70], [60, 70]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [115, 95], t: "caravan", c: "text", size: 11.5, b: true}, {poly: [[270, 120], [380, 120], [380, 78], [270, 78]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [325, 99], t: "car", c: "text", size: 11.5, b: true}, {line: [[170, 102], [270, 102]], c: "text2", w: 2.5}]},
            steps: [
              ["(a) Whole system: $4200 - 500 - 400 = 2400a$", "M1 A1", "", {w: 540, h: 160, items: [{line: [[20, 130], [520, 130]], c: "text2", w: 2}, {poly: [[95, 130], [185, 130], [185, 82], [95, 82]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [140, 106], t: "caravan", c: "text", size: 11.5, b: true}, {poly: [[330, 130], [420, 130], [420, 88], [330, 88]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [375, 109], t: "car", c: "text", size: 11.5, b: true}, {vec: [[95, 106], [59, 106]], c: "danger", w: 2.2}, {text: [40.9, 106], t: "400", c: "danger", size: 12.5, b: true}, {vec: [[185, 106], [219, 106]], c: "accent", w: 2.2}, {text: [234, 106], t: "T", c: "accent", size: 12.5, b: true}, {vec: [[330, 119], [296, 119]], c: "accent", w: 2.2}, {text: [281, 119], t: "T", c: "accent", size: 12.5, b: true}, {vec: [[330, 97], [296, 97]], c: "danger", w: 2.2}, {text: [275.9, 97], t: "500", c: "danger", size: 12.5, b: true}, {vec: [[420, 109], [466, 109]], c: "accent", w: 2.2}, {text: [487.2, 109], t: "4200", c: "accent", size: 12.5, b: true}], cap: "Along the road only."}],
              ["$a = 1.375$ m s$^{-2}$", "A1", "awrt 1.4"],
              ["Caravan: $T - 400 = 900 \\times 1.375$", "M1", ""],
              ["$T = 1640$ N", "A1", "awrt 1640"],
              ["(b) Whole system: $5000 + 500 + 400 = 2400d$", "M1", "$d$ is the deceleration"],
              ["$d = 2.458\\ldots$", "A1", ""],
              ["Caravan, forwards: $T - 400 = -900 \\times 2.458\\ldots$", "M1", ""],
              ["$T = -1812.5$, magnitude 1810 N", "A1", "awrt 1810"],
              ["Negative, so it is a thrust: the bar pushes back on the caravan", "B1", ""]] },
          { v: "B", t: "Up a slope, and a broken rope", m: 9,
            q: "A truck of mass 1000 kg pulls a trailer of mass 600 kg up a straight road inclined at an angle $\\alpha$ to the horizontal, where $\\sin\\alpha = \\frac{1}{20}$, at a constant speed. They are joined by a light rope parallel to the road, as shown in the figure. The resistances to motion have constant magnitudes 300 N on the truck and 200 N on the trailer. (a) Find the driving force of the truck. (3) (b) Find the tension in the rope. (3) The rope breaks. (c) Find the deceleration of the trailer immediately after the rope breaks. (3)",
            fig: {w: 500, h: 190, items: [{poly: [[30, 170], [470, 170], [470, 76.5]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [30, 170, 70, 0, 12], label: "α", c: "accent3"}, {poly: [[312.6, 109.9], [381, 95.4], [374, 62.1], [305.5, 76.7]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [343.3, 86], t: "truck", c: "text", size: 11.5, b: true}, {poly: [[132.7, 148.2], [191.3, 135.7], [185.5, 108.3], [126.8, 120.8]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [159.1, 128.2], t: "trailer", c: "text", size: 11.5, b: true}, {line: [[188.4, 122], [309.7, 96.2]], c: "text2", w: 2.2}]},
            steps: [
              ["(a) Whole system: $D - 300 - 200 - 1600g\\sin\\alpha = 0$", "M1 A1", "Constant speed; the weight has a part down the slope"],
              ["$D = 1300$ N", "A1", "1300 or 1284"],
              ["(b) Trailer: $T - 200 - 600g \\times \\frac{1}{20} = 0$", "M1 A1", ""],
              ["$T = 490$ N", "A1", "490 or 494"],
              ["(c) Trailer alone: $-200 - 600g \\times \\frac{1}{20} = 600a$", "M1 A1", "No tension now"],
              ["Deceleration 0.82 m s$^{-2}$", "A1", "0.82 or 0.823"]] },
          { v: "C", t: "One box on another in a lift", m: 6,
            q: "A lift moves with a DOWNWARD acceleration of 1.3 m s$^{-2}$. Box $A$, of mass 30 kg, is on the floor of the lift and box $B$, of mass 20 kg, is on top of $A$. The figure shows the lift and the boxes. Find (a) the magnitude $R$ of the force of $A$ on $B$, (3) (b) the magnitude $S$ of the force of the floor on $A$. (3)",
            fig: {w: 240, h: 215, items: [{line: [[90, 20], [90, 40]], c: "text2", w: 2}, {poly: [[30, 40], [150, 40], [150, 190], [30, 190]], fill: "muted", alpha: 0.08, c: "text2", w: 1.6}, {poly: [[50, 140], [130, 140], [130, 190], [50, 190]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [90, 165], t: "A 30 kg", c: "text", size: 11.5, b: true}, {poly: [[63, 104], [117, 104], [117, 140], [63, 140]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [90, 122], t: "B 20 kg", c: "text", size: 10.5, b: true}, {vec: [[180, 90], [180, 136]], c: "muted", w: 1.6}, {text: [193, 113], t: "1.3", c: "muted", size: 12, i: true}]},
            steps: [
              ["(a) $B$, down: $20g - R = 20 \\times 1.3$", "M1 A1", "Start with the box that has fewer forces", {w: 300, h: 185, items: [{poly: [[63, 80], [117, 80], [117, 116], [63, 116]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [90, 98], t: "B", c: "text", size: 11.5, b: true}, {vec: [[90, 80], [90, 44]], c: "accent", w: 2.2}, {text: [90, 31], t: "R", c: "accent", size: 12.5, b: true}, {vec: [[90, 116], [90, 152]], c: "accent2", w: 2.2}, {text: [90, 165], t: "20g", c: "accent2", size: 12.5, b: true}, {poly: [[160, 70], [240, 70], [240, 120], [160, 120]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [200, 95], t: "A", c: "text", size: 11.5, b: true}, {vec: [[200, 70], [200, 34]], c: "accent", w: 2.2}, {text: [200, 21], t: "S", c: "accent", size: 12.5, b: true}, {vec: [[192, 120], [192, 152]], c: "accent2", w: 2.2}, {text: [192, 165], t: "30g", c: "accent2", size: 12.5, b: true}, {vec: [[222, 36], [222, 70]], c: "accent", w: 2.2}, {text: [222, 21], t: "R", c: "accent", size: 12.5, b: true}]}],
              ["$R = 170$ N", "A1", ""],
              ["(b) $A$, down: $30g + R - S = 30 \\times 1.3$", "M1 A1ft", "By Newton's third law $B$ pushes down on $A$ with $R$"],
              ["$S = 430$ N", "A1", "430 or 425; check with the whole system: $50g - S = 50 \\times 1.3$"]] },
          { v: "D", t: "Two blocks in contact", m: 6,
            q: "Two blocks of mass 5 kg and 3 kg are in contact on a smooth horizontal surface. A horizontal force of 28 N pushes the 5 kg block, as shown in the figure. (a) Find the acceleration of the blocks. (2) (b) Find the magnitude of the force between the blocks. (2) (c) The 28 N force is applied to the 3 kg block instead, pushing the blocks the other way. Find the new force between the blocks. (2)",
            fig: {w: 420, h: 145, items: [{line: [[20, 120], [400, 120]], c: "text2", w: 2}, {poly: [[150, 120], [230, 120], [230, 60], [150, 60]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [190, 90], t: "5 kg", c: "text", size: 11.5, b: true}, {poly: [[230, 120], [285, 120], [285, 76], [230, 76]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [257, 98], t: "3 kg", c: "text", size: 11.5, b: true}, {vec: [[90, 90], [150, 90]], c: "accent", w: 2.2}, {text: [68.8, 90], t: "28 N", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["(a) $28 = 8a$", "M1", "Whole system"],
              ["$a = 3.5$ m s$^{-2}$", "A1", ""],
              ["(b) 3 kg block: $N = 3 \\times 3.5$", "M1", "$N$ is the only horizontal force on it"],
              ["$= 10.5$ N", "A1", ""],
              ["(c) 5 kg block: $N = 5 \\times 3.5$", "M1", "Same acceleration, but now $N$ moves the heavier block"],
              ["$= 17.5$ N", "A1", ""]] }
        ] },
      { id: "m.particle-equilibrium", title: "A particle in equilibrium under forces at angles", match: "equilibrium",
        rules: [
          "Equilibrium: the resolved forces balance in ANY direction. Two directions give two equations.",
          "Choose the directions so that an unknown drops out: horizontal and vertical, or along and at right angles to a slope.",
          "Check whether an angle is given to the horizontal or to the vertical before choosing $\\sin$ or $\\cos$.",
          "Two strings with different angles have different tensions. Use two letters."],
        traps: [
          {text: "Assuming that each string carries half of the weight."},
          {text: "Writing $R = mg\\cos\\alpha$ on a slope when another force also presses the particle into it."}],
        variations: [
          { v: "A", t: "Hanging from two strings", m: 7,
            q: "A particle of mass 4 kg hangs in equilibrium from two light strings attached to a horizontal ceiling. The strings make angles of 35° and 50° with the ceiling, as shown in the figure. Find the tension in each string.",
            fig: {w: 420, h: 185, items: [{line: [[27.9, 40], [327.3, 40]], c: "text2", w: 2}, {line: [[210, 150], [52.9, 40]], c: "text2", w: 1.8}, {line: [[210, 150], [302.3, 40]], c: "text2", w: 1.8}, {circle: [210, 150, 5], fill: "accent", alpha: 0.8, c: "accent"}, {arc: [52.9, 40, 34, -35, 0], label: "35°", c: "accent3"}, {arc: [302.3, 40, 34, 180, 230], label: "50°", c: "accent3"}, {text: [210, 170], t: "4 kg", c: "text", size: 11.5, b: true}]},
            steps: [
              ["Horizontally: $S\\cos 35° = T\\cos 50°$", "M1 A1", "$S$ in the 35° string, $T$ in the 50° string", {w: 420, h: 225, items: [{line: [[27.9, 40], [327.3, 40]], c: "text2", w: 2}, {line: [[210, 150], [52.9, 40]], c: "text2", w: 1.8}, {line: [[210, 150], [302.3, 40]], c: "text2", w: 1.8}, {circle: [210, 150, 5], fill: "accent", alpha: 0.8, c: "accent"}, {arc: [52.9, 40, 34, -35, 0], label: "35°", c: "accent3"}, {arc: [302.3, 40, 34, 180, 230], label: "50°", c: "accent3"}, {vec: [[210, 150], [160.9, 115.6]], c: "accent", w: 2.2}, {text: [158, 128], t: "S", c: "accent", size: 12, b: true}, {vec: [[210, 150], [248.6, 104]], c: "accent", w: 2.2}, {text: [262, 116], t: "T", c: "accent", size: 12, b: true}, {vec: [[210, 150], [210, 195]], c: "accent2", w: 2.2}, {text: [210, 208], t: "4g", c: "accent2", size: 12.5, b: true}]}],
              ["Vertically: $S\\sin 35° + T\\sin 50° = 4g$", "M1 A1", ""],
              ["$S = \\frac{T\\cos 50°}{\\cos 35°}$, substitute and solve", "dM1", "Depends on both M marks"],
              ["$T = 32$ N", "A1", "32 or 32.2"],
              ["$S = 25$ N", "A1", "25 or 25.3; the steeper string has the greater tension"]],
            methods: [
              {name: "Resolve in two directions", when: "Always works, and gives the method marks one by one", lines: [["$S\\cos 35° = T\\cos 50°$", "M1 A1"], ["$S\\sin 35° + T\\sin 50° = 4g$", "M1 A1"], ["Solve", "dM1 A1 A1"]], rec: true},
              {name: "Triangle of forces", when: "Quick for exactly three forces: draw them head to tail and use the sine rule", lines: [["$\\frac{T}{\\sin 55°} = \\frac{S}{\\sin 40°} = \\frac{4g}{\\sin 85°}$", "M1 A1 M1 A1"], ["$T = 32.2$, $S = 25.3$", "M1 A1 A1"]]}] },
          { v: "B", t: "Pulled aside by a horizontal force", m: 5,
            q: "A particle of mass 0.6 kg hangs from a fixed point by a light string. A horizontal force of magnitude $P$ newtons holds the particle in equilibrium with the string at 25° to the vertical, as shown in the figure. Find (a) the tension in the string, (3) (b) the value of $P$. (2)",
            fig: {w: 300, h: 170, items: [{line: [[140, 20], [260, 20]], c: "text2", w: 2}, {line: [[200, 20], [200, 150]], c: "muted", w: 1, dash: true}, {line: [[200, 20], [144, 140]], c: "text2", w: 1.8}, {circle: [144, 140, 5], fill: "accent", alpha: 0.8, c: "accent"}, {arc: [200, 20, 46, 245, 270], label: "25°", c: "accent3"}, {vec: [[144, 140], [84, 140]], c: "accent", w: 2.2}, {text: [69, 140], t: "P", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["(a) Vertically: $T\\cos 25° = 0.6g$", "M1 A1", "The angle is to the VERTICAL, so $\\cos$ goes with the vertical"],
              ["$T = 6.5$ N", "A1", "6.5 or 6.49"],
              ["(b) Horizontally: $P = T\\sin 25°$", "M1", "Or $P = 0.6g\\tan 25°$"],
              ["$P = 2.7$", "A1", "2.7 or 2.74"]] },
          { v: "C", t: "Held on a smooth slope by a horizontal force", m: 6,
            q: "The figure shows a particle of mass 3 kg held in equilibrium on a smooth plane inclined at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{3}{4}$, by a horizontal force of magnitude $P$ newtons. Find (a) the magnitude of the normal reaction, (3) (b) the value of $P$. (3)",
            fig: {w: 360, h: 235, items: [{poly: [[40, 220], [300, 220], [300, 25]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 220, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[151.6, 136.3], [188.4, 108.7], [169.2, 83.1], [132.4, 110.7]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [160.4, 109.7], t: "3 kg", c: "text", size: 11.5, b: true}, {vec: [[72, 123.5], [142, 123.5]], c: "accent", w: 2.2}, {text: [57, 123.5], t: "P", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["(a) Vertically: $R\\cos\\alpha = 3g$", "M1 A1", "$P$ is horizontal, so it drops out", {w: 360, h: 235, items: [{poly: [[40, 220], [300, 220], [300, 25]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 220, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[151.6, 136.3], [188.4, 108.7], [169.2, 83.1], [132.4, 110.7]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[72, 123.5], [142, 123.5]], c: "accent", w: 2.2}, {text: [57, 123.5], t: "P", c: "accent", size: 12.5, b: true}, {vec: [[150.8, 96.9], [117.8, 52.9]], c: "text2", w: 2.2}, {text: [108.8, 42.5], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[170, 122.5], [170, 177.5]], c: "accent2", w: 2.2}, {text: [170, 190.5], t: "3g", c: "accent2", size: 12.5, b: true}]}],
              ["$R = 3g \\div \\frac{4}{5} = 37$ N", "A1", "37 or 36.8"],
              ["(b) Horizontally: $P = R\\sin\\alpha$", "M1 A1", ""],
              ["$P = 36.75 \\times \\frac{3}{5} = 22$", "A1", "22 or 22.1"]],
            methods: [
              {name: "Horizontal and vertical", when: "Best when one force is horizontal", lines: [["$R\\cos\\alpha = 3g$", "M1 A1 A1"], ["$P = R\\sin\\alpha$", "M1 A1 A1"]], rec: true},
              {name: "Along and at right angles to the plane", when: "Best when there is friction too", lines: [["$P\\cos\\alpha = 3g\\sin\\alpha$", "M1 A1 A1"], ["$R = 3g\\cos\\alpha + P\\sin\\alpha$", "M1 A1 A1"]], slip: "Leaving $P\\sin\\alpha$ out of $R$"}] }
        ] }
    ],
    practice: [
      [1, 4, "Two particles of mass 0.7 kg and 0.3 kg are attached to the ends of a light inextensible string that passes over a smooth fixed pulley. They are released from rest with the string taut and both parts vertical. Find the acceleration of the particles and the tension in the string.",
        ["M1: $0.7g - T = 0.7a$ and $T - 0.3g = 0.3a$", "A1: both correct", "A1: 3.9 m s$^{-2}$ (3.9 or 3.92)", "A1: 4.1 N (4.1 or 4.12)"], {arch: "m.pulleys"}],
      [1, 5, "A book of mass 1.2 kg rests in equilibrium on a horizontal table.", [], { parts: [
        [1, "Find the magnitude of the force of the table on the book.", ["B1: 12 N (12 or 11.8)"]],
        [2, "State the magnitude and direction of the force of the book on the table, naming the law you use.", ["B1: 12 N downwards (follow through)", "B1: Newton's third law"]],
        [2, "A student says that the weight of the book and the force of the table on the book are a pair under Newton's third law. Explain why this is wrong.", ["B1: both of these forces act on the same body, the book; a third-law pair acts on two different bodies", "B1: they are equal because the book is in equilibrium (first law); the pair of the weight is the pull of the book on the Earth"]]],
        arch: "m.towing"}],
      [2, 7, "A block $A$ of mass 2 kg on a rough horizontal table is attached by a light inextensible string, which passes over a smooth pulley at the edge of the table, to a particle $B$ of mass 1.5 kg that hangs freely. The system is released from rest with the string taut, and $B$ moves down with acceleration 2.1 m s$^{-2}$.", [], { parts: [
        [2, "Find the tension in the string.", ["M1: $1.5g - T = 1.5 \\times 2.1$", "A1: 12 N (12 or 11.6)"]],
        [4, "Find the coefficient of friction between $A$ and the table.", ["M1: $T - F = 2 \\times 2.1$", "A1: $F = 7.35$", "M1: $7.35 = \\mu \\times 2g$", "A1: 0.38 (0.38 or 0.375)"]],
        [1, "State how you have used the fact that the string is inextensible.", ["B1: $A$ and $B$ have accelerations of the same magnitude"]]],
        arch: "m.pulleys", fig: {w: 460, h: 245, items: [{poly: [[40, 110], [330, 110], [330, 230], [40, 230]], fill: "muted", alpha: 0.1, c: "text2", w: 1.6}, {circle: [344, 98, 14], c: "text2", w: 1.8}, {line: [[190, 84], [344, 84]], c: "text2", w: 2}, {line: [[358, 98], [358, 150]], c: "text2", w: 2}, {poly: [[120, 64], [190, 64], [190, 110], [120, 110]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [155, 87], t: "A", c: "text", size: 11.5, b: true}, {poly: [[335, 150], [381, 150], [381, 188], [335, 188]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [358, 169], t: "B", c: "text", size: 11.5, b: true}]}}],
      [2, 7, "A locomotive of mass 40 tonnes pulls two trucks, each of mass 10 tonnes, along a straight horizontal track with acceleration 0.2 m s$^{-2}$. The couplings are light and horizontal. The resistance to motion on each vehicle is 100 N for each tonne of its mass.", [], { parts: [
        [3, "Find the driving force of the locomotive.", ["B1: total resistance 6000 N", "M1: $D - 6000 = 60\\,000 \\times 0.2$", "A1: 18 000 N"]],
        [4, "Find the tension in each of the two couplings.", ["M1: both trucks: $T_1 - 2000 = 20\\,000 \\times 0.2$", "A1: 6000 N", "M1: last truck: $T_2 - 1000 = 10\\,000 \\times 0.2$", "A1: 3000 N"]]],
        arch: "m.towing"}],
      [2, 5, "A lantern of weight 30 N is held in equilibrium by two light strings. One string is horizontal and the other makes an angle of 40° with the vertical. Find the tension in each string.",
        ["M1: vertically: $T\\cos 40° = 30$", "A1: $T = 39.2$ N (awrt 39)", "M1: horizontally: $S = T\\sin 40°$", "A1: correct equation", "A1: $S = 25.2$ N (awrt 25)"], {arch: "m.particle-equilibrium"}],
      [3, 10, "The figure shows a block $A$ of mass 4 kg on a rough plane inclined at an angle $\\alpha$ to the horizontal, where $\\sin\\alpha = \\frac{3}{5}$. The coefficient of friction between $A$ and the plane is $\\frac{1}{4}$. $A$ is attached to a light inextensible string that passes over a smooth pulley at the top of the plane. A particle $B$ of mass 5 kg hangs freely from the other end. The system is released from rest with the string taut, and $A$ moves up the plane.", [], { parts: [
        [6, "Find the tension in the string.", ["B1: $R = 4g\\cos\\alpha = \\frac{16g}{5}$", "M1: $F = \\frac{1}{4}R = 0.8g$", "M1: $A$: $T - 4g\\sin\\alpha - F = 4a$", "M1: $B$: $5g - T = 5a$", "A1: $a = 1.96$", "A1: 39 N (39 or 39.2)"]],
        [4, "After $B$ has moved down 1.5 m it hits the ground and does not rebound. Find how much further $A$ moves up the plane, given that it does not reach the pulley.", ["M1: $v^2 = 2 \\times 1.96 \\times 1.5 = 5.88$", "M1: string slack: $-4g\\sin\\alpha - F = 4a'$, so $a' = -7.84$", "M1: $0 = 5.88 - 2 \\times 7.84s$ with their values", "A1: 0.38 m (0.38 or 0.375)"]]],
        arch: "m.pulleys", fig: {w: 400, h: 250, items: [{poly: [[40, 230], [270, 230], [270, 57.5]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 230, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[115, 173.8], [158.2, 141.4], [139, 115.8], [95.8, 148.2]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [127, 144.8], t: "A", c: "text", size: 11.5, b: true}, {line: [[270, 57.5], [282.8, 45.4]], c: "text2", w: 2}, {circle: [282.8, 45.4, 14], c: "text2", w: 1.8}, {line: [[148.6, 128.6], [274.4, 34.2]], c: "text2", w: 2}, {line: [[296.8, 45.4], [296.8, 130]], c: "text2", w: 2}, {poly: [[276.8, 130], [316.8, 130], [316.8, 166], [276.8, 166]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [296.8, 148], t: "B", c: "text", size: 11.5, b: true}]}}],
      [3, 9, "Two particles of mass $m$ and $M$, where $M > m$, are attached to the ends of a light inextensible string that passes over a smooth fixed pulley. They are released from rest with the string taut and both parts vertical. The tension in the string is $T$.", [], { parts: [
        [5, "Show that $T = \\frac{2mMg}{m + M}$.", ["M1: $Mg - T = Ma$", "M1: $T - mg = ma$", "A1: $a = \\frac{(M - m)g}{M + m}$", "M1: substitutes: $T = mg + ma$", "A1*: $T = mg \\times \\frac{(M + m) + (M - m)}{M + m} = \\frac{2mMg}{m + M}$"]],
        [4, "Show that the force of the string on the pulley is less than the total weight of the two particles.", ["B1: force on the pulley is $2T = \\frac{4mMg}{m + M}$", "M1: $(m + M)g - \\frac{4mMg}{m + M}$", "A1: $= \\frac{(M - m)^2g}{m + M}$", "A1*: this is positive because $M \\ne m$, so the force is less than $(m + M)g$"]]],
        arch: "m.pulleys"}],
      [3, 9, "A car of mass 1400 kg tows a trailer of mass 600 kg up a straight road inclined at an angle $\\alpha$ to the horizontal, where $\\sin\\alpha = \\frac{1}{14}$. The tow-bar is light and parallel to the road. The resistances to motion have constant magnitudes 500 N on the car and 300 N on the trailer. The driving force of the car is 3800 N.", [], { parts: [
        [3, "Find the acceleration of the car.", ["M1: whole system: $3800 - 800 - 2000g\\sin\\alpha = 2000a$", "A1: correct equation, with $2000g\\sin\\alpha = 1400$", "A1: 0.8 m s$^{-2}$"]],
        [3, "Find the tension in the tow-bar.", ["M1: trailer: $T - 300 - 600g\\sin\\alpha = 600 \\times 0.8$", "A1: correct equation", "A1: 1200 N"]],
        [3, "The tow-bar breaks if the tension in it is greater than 2000 N. Find the greatest possible acceleration of the car and trailer up this road.", ["M1: $2000 - 300 - 420 = 600a$", "A1: correct equation", "A1: 2.1 m s$^{-2}$ (2.1 or 2.13)"]]],
        arch: "m.towing"}]
    ]
  };

  /* ================= M8.5 Resultant forces ================= */
  L["M8.5"] = {
    archetypes: [
      { id: "m.forces-ij",
        rules: [
          "Add the $\\mathbf{i}$-components and the $\\mathbf{j}$-components of all the forces to get the resultant $\\mathbf{R}$.",
          "Magnitude $\\sqrt{x^2 + y^2}$; angle with $\\mathbf{i}$ from $\\tan^{-1}\\frac{|y|}{|x|}$, and a sketch to see which quarter it is in.",
          "Parallel to $p\\mathbf{i} + q\\mathbf{j}$: $\\frac{y}{x} = \\frac{q}{p}$. In the SAME direction: also check that the signs match.",
          "Equilibrium: both component totals are zero, which gives two equations.",
          "For the motion: $\\mathbf{R} = m\\mathbf{a}$, then $\\mathbf{v} = \\mathbf{u} + \\mathbf{a}t$."],
        traps: [
          {text: "Turning the ratio upside down: for a direction $-\\mathbf{i} + 2\\mathbf{j}$ the $\\mathbf{j}$-part is $-2$ times the $\\mathbf{i}$-part."},
          {text: "Adding the magnitudes of the forces instead of the forces themselves."},
          {text: "Giving only the positive value when the square of an unknown is known."}],
        variations: [
          { v: "A", t: "A resultant in a given direction", m: 8,
            q: "Two forces $\\mathbf{F}_1 = (3\\mathbf{i} + 4\\mathbf{j})$ N and $\\mathbf{F}_2 = (p\\mathbf{i} + q\\mathbf{j})$ N, where $p$ and $q$ are constants, act on a particle of mass 0.5 kg. The resultant of the two forces acts in the direction of the vector $-\\mathbf{i} + 2\\mathbf{j}$. (a) Show that $2p + q + 10 = 0$. (4) (b) Given that $q = 0$ and that the particle starts from rest, find its speed after 2 seconds. (4)",
            steps: [
              ["(a) Resultant $(3 + p)\\mathbf{i} + (4 + q)\\mathbf{j}$", "M1", "Adds the forces"],
              ["$\\frac{4 + q}{3 + p} = \\frac{2}{-1}$", "M1 A1", "Ratio of the components"],
              ["$4 + q = -6 - 2p$, so $2p + q + 10 = 0$", "A1*", ""],
              ["(b) $q = 0$ gives $p = -5$, so the resultant is $-2\\mathbf{i} + 4\\mathbf{j}$", "B1", ""],
              ["$\\mathbf{a} = -4\\mathbf{i} + 8\\mathbf{j}$", "M1", "Divides by 0.5"],
              ["$\\mathbf{v} = -8\\mathbf{i} + 16\\mathbf{j}$ after 2 s", "M1", "From rest"],
              ["Speed $\\sqrt{8^2 + 16^2} = 17.9$ m s$^{-1}$", "A1", "awrt 17.9, or $8\\sqrt{5}$"]] },
          { v: "B", t: "A resultant with a given magnitude", m: 6,
            q: "Forces $(4\\mathbf{i} + k\\mathbf{j})$ N and $(8\\mathbf{i} - 2k\\mathbf{j})$ N, where $k$ is a constant, act on a particle. The magnitude of their resultant is 13 N. (a) Find the two possible values of $k$. (4) (b) Find the size of the angle between the resultant and the vector $\\mathbf{i}$. (2)",
            steps: [
              ["(a) Resultant $12\\mathbf{i} - k\\mathbf{j}$", "B1", ""],
              ["$12^2 + k^2 = 13^2$", "M1 A1", ""],
              ["$k = 5$ or $k = -5$", "A1", "Both"],
              ["(b) $\\tan^{-1}\\frac{5}{12}$", "M1", "Same size for both values of $k$"],
              ["$= 22.6°$", "A1", "awrt 23°"]] },
          { v: "C", t: "Three forces in equilibrium", m: 5,
            q: "A particle is in equilibrium under the action of three forces: $(a\\mathbf{i} + 2b\\mathbf{j})$ N, $(-3b\\mathbf{i} + a\\mathbf{j})$ N and $(10\\mathbf{i} - 25\\mathbf{j})$ N, where $a$ and $b$ are constants. Find the value of $a$ and the value of $b$.",
            steps: [
              ["$\\mathbf{i}$: $a - 3b + 10 = 0$", "M1 A1", "Component total zero"],
              ["$\\mathbf{j}$: $2b + a - 25 = 0$", "A1", ""],
              ["Subtract: $5b = 35$", "M1", "Solves the two equations"],
              ["$b = 7$, $a = 11$", "A1", "Check: $11 - 21 + 10 = 0$"]] }
        ] },
      { id: "m.forces-bearing", title: "Forces given by a size and a direction", match: "bearing|magnitude-direction",
        rules: [
          "Draw the forces from one point with a north line. For a bearing $\\theta$: east part $F\\sin\\theta$, north part $F\\cos\\theta$ (signs come out right for any bearing).",
          "Add the east parts and the north parts; then find the magnitude and the bearing of the resultant.",
          "Two forces only: a triangle, drawn head to tail, with the cosine rule and then the sine rule is just as quick.",
          "If the resultant is due east, the north parts must total zero.",
          "Give a bearing with three figures before the decimal point, clockwise from north."],
        traps: [
          {text: "Putting the angle between the forces inside the triangle. Head to tail, the inside angle is 180° minus it."},
          {text: "Using $\\cos$ for the east part of a bearing. The angle is measured from north."},
          {text: "Stopping at an acute angle from $\\tan^{-1}$ without turning it into a bearing."}],
        variations: [
          { v: "A", t: "Two forces at right angles", m: 5,
            q: "Two horizontal forces act on a particle: 14 N on a bearing of 030° and 9 N on a bearing of 120°, as shown in the figure. Find (a) the magnitude of the resultant force, (2) (b) the bearing on which it acts. (3)",
            fig: {w: 260, h: 200, items: [{vec: [[110, 130], [110, 60]], c: "muted", w: 1.2}, {text: [110, 49], t: "N", c: "muted", size: 11}, {vec: [[110, 130], [157.5, 47.7]], c: "accent", w: 2.2}, {text: [166.6, 36.5], t: "14 N", c: "accent", size: 12.5, b: true}, {vec: [[110, 130], [175, 167.5]], c: "accent", w: 2.2}, {text: [190.3, 174], t: "9 N", c: "accent", size: 12.5, b: true}, {arc: [110, 130, 30, 60, 90], label: "30°", c: "accent3"}, {pt: [110, 130], r: 3, c: "text2"}]},
            steps: [
              ["(a) The forces are perpendicular ($120° - 30° = 90°$): $\\sqrt{14^2 + 9^2}$", "M1", "Look for this first"],
              ["$= 16.6$ N", "A1", "awrt 17, or $\\sqrt{277}$"],
              ["(b) Angle from the 14 N force: $\\tan^{-1}\\frac{9}{14} = 32.7°$", "M1 A1", ""],
              ["Bearing $030° + 32.7° = 063°$", "A1", "awrt 063°"]] },
          { v: "B", t: "Resolve east and north, then find the acceleration", m: 8,
            q: "Two horizontal forces act on a particle of mass 4 kg on a smooth horizontal plane: 25 N due north and 18 N on a bearing of 110°, as shown in the figure. Find (a) the magnitude and the bearing of the resultant force, (6) (b) the magnitude of the acceleration of the particle. (2)",
            fig: {w: 260, h: 200, items: [{vec: [[90, 150], [90, 40]], c: "muted", w: 1.2}, {text: [90, 29], t: "N", c: "muted", size: 11}, {vec: [[90, 150], [90, 65]], c: "accent", w: 2.2}, {text: [62, 100], t: "25 N", c: "text", size: 12, b: true}, {vec: [[90, 150], [160.5, 175.7]], c: "accent", w: 2.2}, {text: [180, 180.1], t: "18 N", c: "accent", size: 12.5, b: true}, {arc: [90, 150, 26, -20, 90], label: "110°", c: "accent3"}, {pt: [90, 150], r: 3, c: "text2"}]},
            steps: [
              ["(a) East: $18\\sin 110° = 16.91\\ldots$", "M1", "Resolves; the 25 N force has no east part"],
              ["North: $25 + 18\\cos 110° = 18.84\\ldots$", "A1", "$\\cos 110°$ is negative: this force has a part due south"],
              ["$\\sqrt{16.91\\ldots^2 + 18.84\\ldots^2} = 25.3$ N", "M1 A1", "awrt 25"],
              ["$\\tan^{-1}\\frac{16.91\\ldots}{18.84\\ldots}$", "M1", "East over north gives the angle from north"],
              ["Bearing 042°", "A1", "awrt 042°"],
              ["(b) $a = \\frac{25.3\\ldots}{4}$", "M1", "$F = ma$ with the resultant"],
              ["$= 6.33$ m s$^{-2}$", "A1", "awrt 6.3"]] },
          { v: "C", t: "Two pulls at an angle to each other", m: 5,
            q: "Two tugs pull a ship with horizontal forces of 7 kN and 5 kN. The angle between the forces is 40°, as shown in the figure. Find the magnitude of the resultant of the two forces and the angle it makes with the 7 kN force.",
            fig: {w: 280, h: 165, items: [{vec: [[60, 140], [200, 140]], c: "accent", w: 2.2}, {text: [221.2, 140], t: "7 kN", c: "accent", size: 12.5, b: true}, {vec: [[60, 140], [136.6, 75.7]], c: "accent", w: 2.2}, {text: [151.7, 67.4], t: "5 kN", c: "accent", size: 12.5, b: true}, {arc: [60, 140, 36, 0, 40], label: "40°", c: "accent3"}, {pt: [60, 140], r: 3, c: "text2"}]},
            steps: [
              ["$R^2 = 7^2 + 5^2 - 2 \\times 7 \\times 5\\cos 140°$", "M1 A1", "Cosine rule in the triangle of forces", {w: 320, h: 185, items: [{vec: [[60, 150], [200, 150]], c: "accent", w: 2.2}, {vec: [[200, 150], [276.6, 85.7]], c: "accent", w: 2.2}, {vec: [[60, 150], [276.6, 85.7]], c: "accent2", w: 2.4}, {line: [[200, 150], [265, 150]], c: "muted", w: 1, dash: true}, {arc: [200, 150, 30, 0, 40], label: "40°", c: "accent3"}, {arc: [200, 150, 16, 40, 180], label: "140°", c: "accent3"}, {text: [130, 165], t: "7", c: "text", size: 12, b: true}, {text: [256, 126], t: "5", c: "text", size: 12, b: true}, {text: [155, 106], t: "R", c: "accent2", size: 12, b: true}], cap: "Head to tail: the angle inside the triangle is 180° − 40° = 140°."}],
              ["$R = 11.3$ kN", "A1", "awrt 11.3"],
              ["$\\frac{\\sin\\phi}{5} = \\frac{\\sin 140°}{11.29\\ldots}$", "M1", "Sine rule"],
              ["$\\phi = 16.5°$", "A1", "awrt 17°"]],
            methods: [
              {name: "Resolve along the 7 kN force", when: "Safest, and it works for any number of forces", lines: [["$X = 7 + 5\\cos 40°$, $Y = 5\\sin 40°$", "M1 A1"], ["$R = \\sqrt{X^2 + Y^2} = 11.3$", "A1"], ["$\\tan\\phi = \\frac{Y}{X}$, $\\phi = 16.5°$", "M1 A1"]], rec: true},
              {name: "Triangle of forces", when: "Quick for two forces", lines: [["Cosine rule with 140°", "M1 A1 A1"], ["Sine rule", "M1 A1"]], slip: "Using 40° in the cosine rule gives the difference of the forces, 4.5 kN"}] },
          { v: "D", t: "An unknown force from a known direction", m: 5,
            q: "Two horizontal forces act on a particle: 40 N on a bearing of 060° and $P$ newtons on a bearing of 160°. Their resultant acts due east. Find (a) the value of $P$, (3) (b) the magnitude of the resultant. (2)",
            steps: [
              ["(a) North parts total zero: $40\\cos 60° = P\\cos 20°$", "M1 A1", "160° is 20° from south"],
              ["$P = 21.3$", "A1", "awrt 21"],
              ["(b) East: $40\\sin 60° + 21.28\\ldots\\sin 20°$", "M1", ""],
              ["$= 41.9$ N", "A1", "awrt 42"]] }
        ] }
    ],
    practice: [
      [1, 4, "Two forces, $(-2\\mathbf{i} + 7\\mathbf{j})$ N and $(8\\mathbf{i} + \\mathbf{j})$ N, act on a particle. Find the magnitude of the resultant force and the angle it makes with the vector $\\mathbf{i}$.",
        ["B1: $6\\mathbf{i} + 8\\mathbf{j}$", "B1: 10 N", "M1: $\\tan^{-1}\\frac{8}{6}$", "A1: 53.1° (awrt 53°)"], {arch: "m.forces-ij"}],
      [1, 3, "A particle is in equilibrium under the action of three forces: $(-3\\mathbf{i} - 11\\mathbf{j})$ N, $(-4\\mathbf{i} + 4\\mathbf{j})$ N and $\\mathbf{F}$. Find the magnitude of $\\mathbf{F}$.",
        ["M1: $\\mathbf{F} = -(-7\\mathbf{i} - 7\\mathbf{j})$", "A1: $7\\mathbf{i} + 7\\mathbf{j}$", "A1: 9.90 N (awrt 9.9), or $7\\sqrt{2}$"], {arch: "m.forces-ij"}],
      [1, 4, "Two horizontal forces, each of magnitude 10 N, act on a particle, one on a bearing of 200° and the other on a bearing of 320°. Find the magnitude of their resultant and the bearing on which it acts.",
        ["M1: angle between the forces is 120°, so the triangle of forces has equal sides and an angle of 60°, or resolves east and north", "A1: 10 N", "M1: by symmetry the resultant is halfway between the two forces", "A1: bearing 260°"], {arch: "m.forces-bearing"}],
      [2, 7, "[In this question $\\mathbf{i}$ and $\\mathbf{j}$ are unit vectors due east and due north.] A particle $P$ of mass 0.8 kg moves under the action of two forces, $(1.2\\mathbf{i} + 2\\mathbf{j})$ N and $(0.4\\mathbf{i} - 3.2\\mathbf{j})$ N. When $t = 0$ the particle is at the point $A$ and its velocity is $(-4\\mathbf{i} + 5\\mathbf{j})$ m s$^{-1}$.", [], { parts: [
        [4, "Find the velocity of $P$ when $t = 4$ seconds.", ["M1: resultant $1.6\\mathbf{i} - 1.2\\mathbf{j}$", "M1: $\\mathbf{a} = 2\\mathbf{i} - 1.5\\mathbf{j}$", "M1: $\\mathbf{v} = \\mathbf{u} + 4\\mathbf{a}$", "A1: $(4\\mathbf{i} - \\mathbf{j})$ m s$^{-1}$"]],
        [3, "Show that $P$ is due north of $A$ when $t = 4$, and find its distance from $A$.", ["M1: displacement $4(-4\\mathbf{i} + 5\\mathbf{j}) + 8(2\\mathbf{i} - 1.5\\mathbf{j})$", "A1: $0\\mathbf{i} + 8\\mathbf{j}$: no $\\mathbf{i}$-part and a positive $\\mathbf{j}$-part, so due north", "A1: 8 m"]]],
        arch: "m.forces-ij"}],
      [2, 10, "The figure shows three horizontal forces acting on a particle of mass 5 kg on a smooth horizontal plane: 12 N on a bearing of 045°, 20 N on a bearing of 150° and 8 N due west.", [], { parts: [
        [6, "Find the magnitude and the bearing of the resultant force.", ["M1: east: $12\\sin 45° + 20\\sin 150° - 8$", "A1: $10.48\\ldots$", "A1: north: $12\\cos 45° + 20\\cos 150° = -8.83\\ldots$", "M1: Pythagoras and $\\tan^{-1}$", "A1: 13.7 N (awrt)", "A1: 130° (awrt)"]],
        [2, "Find the magnitude of the acceleration of the particle.", ["M1: $\\frac{13.7\\ldots}{5}$", "A1: 2.74 m s$^{-2}$ (awrt 2.7)"]],
        [2, "A fourth force is added so that the particle moves with constant velocity. State its magnitude and bearing.", ["B1ft: 13.7 N", "B1ft: 310°, opposite to the resultant"]]],
        arch: "m.forces-bearing", fig: {w: 300, h: 250, items: [{vec: [[150, 150], [150, 75]], c: "muted", w: 1.2}, {text: [150, 64], t: "N", c: "muted", size: 11}, {vec: [[150, 150], [188.9, 111.1]], c: "accent", w: 2.2}, {text: [202.6, 101.9], t: "12 N", c: "accent", size: 12.5, b: true}, {vec: [[150, 150], [190, 219.3]], c: "accent", w: 2.2}, {text: [199.1, 230.5], t: "20 N", c: "accent", size: 12.5, b: true}, {vec: [[150, 150], [110, 150]], c: "accent", w: 2.2}, {text: [91.9, 150], t: "8 N", c: "accent", size: 12.5, b: true}, {pt: [150, 150], r: 3, c: "text2"}]}}],
      [3, 7, "Two forces, $(2\\lambda\\mathbf{i} + \\lambda\\mathbf{j})$ N and $(-\\mathbf{i} - 8\\mathbf{j})$ N, where $\\lambda$ is a constant, act on a particle of mass 2.5 kg which starts from rest. The resultant of the forces is parallel to the vector $\\mathbf{i} - \\mathbf{j}$.", [], { parts: [
        [3, "Find the value of $\\lambda$.", ["M1: resultant $(2\\lambda - 1)\\mathbf{i} + (\\lambda - 8)\\mathbf{j}$", "M1: $2\\lambda - 1 = -(\\lambda - 8)$", "A1: $\\lambda = 3$"]],
        [4, "Find the distance the particle moves in the first 4 seconds.", ["B1: resultant $5\\mathbf{i} - 5\\mathbf{j}$", "M1: $\\mathbf{a} = 2\\mathbf{i} - 2\\mathbf{j}$", "M1: $\\frac{1}{2}\\sqrt{2^2 + 2^2} \\times 4^2$", "A1: 22.6 m (awrt), or $16\\sqrt{2}$"]]],
        arch: "m.forces-ij"}],
      [3, 8, "The figure shows two horizontal forces, of magnitude 15 N and 9 N, acting at an angle $\\theta$ to each other on a particle of mass 3 kg. The magnitude of their resultant is 21 N.", [], { parts: [
        [4, "Find the value of $\\theta$.", ["M1: $21^2 = 15^2 + 9^2 - 2 \\times 15 \\times 9\\cos(180° - \\theta)$, or resolves", "A1: $441 = 306 + 270\\cos\\theta$", "A1: $\\cos\\theta = \\frac{1}{2}$", "A1: $\\theta = 60°$"]],
        [1, "Find the magnitude of the acceleration of the particle.", ["B1: 7 m s$^{-2}$"]],
        [3, "The magnitudes of the forces do not change, but the angle between them is halved. Find the new magnitude of the acceleration.", ["M1: $R^2 = 306 + 270\\cos 30°$", "A1: $R = 23.2\\ldots$", "A1: 7.74 m s$^{-2}$ (awrt 7.7)"]]],
        arch: "m.forces-bearing", fig: {w: 270, h: 175, items: [{vec: [[60, 150], [180, 150]], c: "accent", w: 2.2}, {text: [201.2, 150], t: "15 N", c: "accent", size: 12.5, b: true}, {vec: [[60, 150], [114.6, 84.9]], c: "accent", w: 2.2}, {text: [125.6, 74.9], t: "9 N", c: "accent", size: 12.5, b: true}, {arc: [60, 150, 34, 0, 50], label: "θ", c: "accent3"}, {pt: [60, 150], r: 3, c: "text2"}]}}]
    ]
  };

  /* ================= M8.6 Friction ================= */
  L["M8.6"] = {
    archetypes: [
      { id: "m.inclined-plane",
        rules: [
          "Resolve along the plane and at right angles to it. Weight: $mg\\sin\\alpha$ down the plane, $mg\\cos\\alpha$ into it.",
          "At right angles to the plane there is no acceleration, so this equation gives $R$. Include every force that is not along the plane.",
          "Moving: friction is $\\mu R$ and acts AGAINST the direction of motion: down the plane on the way up, up the plane on the way down.",
          "Along the plane: $F = ma$. If the particle turns round, friction changes direction, so find a new $a$.",
          "With $\\tan\\alpha = \\frac{3}{4}$ use $\\sin\\alpha = \\frac{3}{5}$, $\\cos\\alpha = \\frac{4}{5}$. For a particle sliding under its weight alone, the mass cancels."],
        traps: [
          {text: "Writing $R = mg$, or $R = mg\\cos\\alpha$ when another force has a part at right angles to the plane."},
          {text: "Using the same acceleration going up and coming down a rough plane."},
          {text: "Assuming that a particle slides back down. It only does so if $mg\\sin\\alpha > \\mu mg\\cos\\alpha$, that is, $\\tan\\alpha > \\mu$."}],
        variations: [
          { v: "A", t: "Released from rest, slides down", m: 8,
            q: "A box is released from rest on a rough plane inclined at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{7}{24}$. The coefficient of friction between the box and the plane is $\\frac{1}{8}$. The box is modelled as a particle and slides down a line of greatest slope. Find (a) the acceleration of the box, (6) (b) the distance the box slides in the first 2.5 seconds. (2)",
            steps: [
              ["(a) $R = mg\\cos\\alpha$", "B1", "At right angles to the plane", {w: 440, h: 215, items: [{poly: [[40, 190], [400, 190], [400, 85]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 190, 36, 0, 16.3], label: "α", c: "accent3"}, {poly: [[203.2, 142.4], [251.2, 128.4], [242.2, 97.7], [194.2, 111.7]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[218.2, 104.7], [204.8, 58.6]], c: "text2", w: 2.2}, {text: [200.6, 46.1], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[227.2, 135.4], [227.2, 187.4]], c: "accent2", w: 2.2}, {text: [227.2, 200.4], t: "mg", c: "accent2", size: 12.5, b: true}, {vec: [[246.7, 113], [292.8, 99.6]], c: "danger", w: 2.2}, {text: [307.2, 96], t: "F", c: "danger", size: 12.5, b: true}, {vec: [[177.6, 108.2], [139.2, 119.4]], c: "muted", w: 1.6}, {text: [162, 101.3], t: "a", c: "muted", size: 12, i: true}], cap: "Moving down, so friction acts up the plane."}],
              ["$F = \\frac{1}{8}mg\\cos\\alpha$", "M1", "Sliding, so $F = \\mu R$"],
              ["$mg\\sin\\alpha - \\frac{1}{8}mg\\cos\\alpha = ma$", "M1 A1", "Down the plane positive"],
              ["$a = g\\left(\\frac{7}{25} - \\frac{1}{8} \\times \\frac{24}{25}\\right)$", "M1", "7, 24, 25 triangle"],
              ["$= 1.6$ m s$^{-2}$", "A1", "1.6 or 1.57"],
              ["(b) $s = \\frac{1}{2} \\times 1.568 \\times 2.5^2$", "M1", ""],
              ["$= 4.9$ m", "A1", ""]] },
          { v: "B", t: "Projected up, then slides back", m: 11,
            q: "A particle is projected with speed 7 m s$^{-1}$ up a line of greatest slope of a rough plane inclined at an angle $\\alpha$ to the horizontal, where $\\sin\\alpha = \\frac{3}{5}$. The coefficient of friction between the particle and the plane is $\\frac{1}{2}$. (a) Find the distance the particle moves up the plane before it comes to rest. (5) (b) Show that the particle then slides back down the plane. (2) (c) Find its speed when it returns to its starting point. (4)",
            steps: [
              ["(a) $R = \\frac{4}{5}mg$ and $F = \\frac{1}{2}R = \\frac{2}{5}mg$", "B1", "", {w: 380, h: 245, items: [{poly: [[40, 225], [310, 225], [310, 22.5]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 225, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[155, 138.8], [195, 108.8], [175.8, 83.2], [135.8, 113.2]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[155.8, 98.2], [127, 59.8]], c: "text2", w: 2.2}, {text: [118, 49.3], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[175, 123.8], [175, 178.8]], c: "accent2", w: 2.2}, {text: [175, 191.8], t: "mg", c: "accent2", size: 12.5, b: true}, {vec: [[145.4, 126], [107, 154.8]], c: "danger", w: 2.2}, {text: [95, 162.6], t: "F", c: "danger", size: 12.5, b: true}], cap: "Moving up: friction acts down the plane."}],
              ["Up the plane: $-\\frac{3}{5}mg - \\frac{2}{5}mg = ma$", "M1", "Both forces act down the plane"],
              ["$a = -g$", "A1", "$-9.8$"],
              ["$0 = 7^2 - 2 \\times 9.8s$, $s = 2.5$ m", "M1 A1", "$v^2 = u^2 + 2as$ with their $a$"],
              ["(b) At rest: part of the weight down the plane $\\frac{3}{5}mg$; greatest friction $\\frac{2}{5}mg$", "M1", "Compare the two"],
              ["$\\frac{3}{5}mg > \\frac{2}{5}mg$, so it slides down", "A1", ""],
              ["(c) Down the plane: $\\frac{3}{5}mg - \\frac{2}{5}mg = ma$", "M1", "Friction now acts up the plane"],
              ["$a = \\frac{g}{5} = 1.96$", "A1", ""],
              ["$v^2 = 2 \\times 1.96 \\times 2.5$", "M1", ""],
              ["$v = 3.1$ m s$^{-1}$", "A1", "3.1 or 3.13"]],
            trap: "Using $a = -9.8$ for the way down gives 7 m s$^{-1}$, as if friction had not changed direction." },
          { v: "C", t: "Pulled up by a rope at an angle to the plane", m: 8,
            q: "The figure shows a crate of mass 8 kg being pulled up a line of greatest slope of a rough plane inclined at 15° to the horizontal, at a constant speed. The rope is light and makes an angle of 20° with the plane. The coefficient of friction between the crate and the plane is 0.3. Find (a) the tension in the rope, (7) (b) the magnitude of the normal reaction. (1)",
            fig: {w: 450, h: 200, items: [{poly: [[40, 185], [410, 185], [410, 85.9]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 185, 60, 0, 15], label: "15°", c: "accent3"}, {poly: [[182.4, 146.9], [230.6, 133.9], [222.4, 103], [174.1, 115.9]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [202.4, 124.9], t: "8 kg", c: "text", size: 11.5, b: true}, {vec: [[226.5, 118.5], [292, 72.6]], c: "accent", w: 2.2}, {text: [304.3, 65.1], t: "T", c: "accent", size: 12.5, b: true}, {line: [[226.5, 118.5], [308.6, 96.5]], c: "muted", w: 1, dash: true}, {arc: [226.5, 118.5, 54, 15, 35], label: "20°", c: "accent3"}]},
            steps: [
              ["(a) At right angles to the plane: $R + T\\sin 20° = 8g\\cos 15°$", "M1 A1", "The rope lifts a little", {w: 450, h: 215, items: [{poly: [[40, 185], [410, 185], [410, 85.9]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 185, 60, 0, 15], label: "15°", c: "accent3"}, {poly: [[182.4, 146.9], [230.6, 133.9], [222.4, 103], [174.1, 115.9]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[226.5, 118.5], [292, 72.6]], c: "accent", w: 2.2}, {text: [304.3, 65.1], t: "T", c: "accent", size: 12.5, b: true}, {line: [[226.5, 118.5], [308.6, 96.5]], c: "muted", w: 1, dash: true}, {arc: [226.5, 118.5, 54, 15, 35], label: "20°", c: "accent3"}, {vec: [[198.2, 109.5], [185.8, 63.1]], c: "text2", w: 2.2}, {text: [181.9, 50.6], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[206.5, 140.4], [206.5, 190.4]], c: "accent2", w: 2.2}, {text: [206.5, 203.4], t: "8g", c: "accent2", size: 12.5, b: true}, {vec: [[178.2, 131.4], [134.7, 143]], c: "danger", w: 2.2}, {text: [120.3, 146.4], t: "F", c: "danger", size: 12.5, b: true}], cap: "$T$ has a part $T\\sin 20°$ away from the plane, so $R$ is smaller."}],
              ["Along the plane: $T\\cos 20° = 8g\\sin 15° + F$", "M1 A1", "Constant speed: no resultant force"],
              ["$F = 0.3R$", "B1", ""],
              ["$T\\cos 20° = 8g\\sin 15° + 0.3(8g\\cos 15° - T\\sin 20°)$", "dM1", "Removes $R$; depends on both M marks"],
              ["$T = 41$ N", "A1", "41 or 41.3"],
              ["(b) $R = 8g\\cos 15° - 41.2\\ldots\\sin 20° = 62$ N", "B1ft", "62 or 61.6"]] },
          { v: "D", t: "A horizontal force on a slope", m: 8,
            q: "The figure shows a parcel of mass 4 kg on a rough plane inclined at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{3}{4}$. A horizontal force of magnitude $P$ newtons acts on the parcel. The coefficient of friction between the parcel and the plane is $\\frac{1}{4}$. The parcel is in equilibrium and on the point of moving UP the plane. Find the value of $P$.",
            fig: {w: 380, h: 240, items: [{poly: [[80, 220], [320, 220], [320, 40]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [80, 220, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[180, 145], [220, 115], [200.8, 89.4], [160.8, 119.4]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [190.4, 117.2], t: "4 kg", c: "text", size: 11.5, b: true}, {vec: [[105.4, 132.2], [170.4, 132.2]], c: "accent", w: 2.2}, {text: [90.4, 132.2], t: "P", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["At right angles to the plane: $R = 4g\\cos\\alpha + P\\sin\\alpha$", "M1 A1", "$P$ presses the parcel into the plane", {w: 380, h: 240, items: [{poly: [[80, 220], [320, 220], [320, 40]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [80, 220, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[180, 145], [220, 115], [200.8, 89.4], [160.8, 119.4]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[105.4, 132.2], [170.4, 132.2]], c: "accent", w: 2.2}, {text: [90.4, 132.2], t: "P", c: "accent", size: 12.5, b: true}, {vec: [[180.8, 104.4], [149.6, 62.8]], c: "text2", w: 2.2}, {text: [140.6, 52.4], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[200, 130], [200, 182]], c: "accent2", w: 2.2}, {text: [200, 195], t: "4g", c: "accent2", size: 12.5, b: true}, {vec: [[175.2, 138.6], [139.2, 165.6]], c: "danger", w: 2.2}, {text: [128.8, 172.2], t: "F", c: "danger", size: 12.5, b: true}]}],
              ["Along the plane: $P\\cos\\alpha = 4g\\sin\\alpha + F$", "M1 A1", "About to move up, so friction acts down"],
              ["$F = \\frac{1}{4}R$", "B1", "Limiting"],
              ["$\\frac{4}{5}P = \\frac{12g}{5} + \\frac{1}{4}\\left(\\frac{16g}{5} + \\frac{3}{5}P\\right)$", "dM1", ""],
              ["$0.65P = 3.2g$", "A1", ""],
              ["$P = 48$", "A1", "48 or 48.2"]],
            methods: [
              {name: "Along and at right angles to the plane", when: "Usual choice: friction and $R$ each appear in one equation", lines: [["$R = 4g\\cos\\alpha + P\\sin\\alpha$", "M1 A1"], ["$P\\cos\\alpha = 4g\\sin\\alpha + \\frac{1}{4}R$", "M1 A1 B1"], ["$P = 48.2$", "dM1 A1 A1"]], rec: true},
              {name: "Horizontal and vertical", when: "Neat here, because $P$ and the weight are horizontal and vertical", lines: [["$R\\cos\\alpha - F\\sin\\alpha = 4g$, so $0.65R = 4g$", "M1 A1 B1"], ["$P = R\\sin\\alpha + F\\cos\\alpha = 0.8R$", "M1 A1 dM1"], ["$P = 48.2$", "A1 A1"]]}] }
        ] },
      { id: "m.friction-statics", title: "Will it slip? Friction at rest on a slope", match: "point of sliding|limiting|held by horizontal force",
        rules: [
          "At rest: find the friction NEEDED from equilibrium, then compare it with the greatest possible, $\\mu R$. It stays at rest if $F \\le \\mu R$.",
          "Just about to slip: $F = \\mu R$, against the way it is about to move.",
          "A range of forces: the least force stops it sliding DOWN (friction up the plane); the greatest is just before it moves UP (friction down the plane).",
          "Only its own weight: on the point of sliding means $\\mu = \\tan\\alpha$. The mass does not matter."],
        traps: [
          {text: "Writing $F = \\mu R$ for every particle at rest."},
          {text: "Using the same direction of friction for the least and the greatest force."},
          {text: "Finishing with \"it does not move\" and no comparison of two numbers."}],
        variations: [
          { v: "A", t: "The least and the greatest force", m: 9,
            q: "The figure shows a block of mass 10 kg on a rough plane inclined at 30° to the horizontal. The coefficient of friction between the block and the plane is 0.2. A force of magnitude $P$ newtons, acting up the plane along a line of greatest slope, holds the block in equilibrium. Find the range of possible values of $P$.",
            fig: {w: 400, h: 230, items: [{poly: [[40, 215], [340, 215], [340, 41.8]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 215, 36, 0, 30], label: "30°", c: "accent3"}, {poly: [[168.3, 140.9], [211.7, 115.9], [195.7, 88.2], [152.3, 113.2]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [182, 114.5], t: "10 kg", c: "text", size: 11.5, b: true}, {vec: [[203.7, 102], [255.6, 72]], c: "accent", w: 2.2}, {text: [268.6, 65.5], t: "P", c: "accent", size: 12.5, b: true}]},
            steps: [
              ["$R = 10g\\cos 30°$", "B1", "$P$ is along the plane, so it is not in $R$", {w: 550, h: 210, items: [{poly: [[20, 175], [250, 175], [250, 42.2]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [20, 175, 30, 0, 30], label: "30°", c: "accent3"}, {poly: [[117.7, 118.6], [152.3, 98.6], [139.3, 76.1], [104.7, 96.1]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[122, 86.1], [105, 56.6]], c: "text2", w: 2.2}, {text: [97.5, 45.4], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[135, 108.6], [135, 148.6]], c: "accent2", w: 2.2}, {text: [135, 161.6], t: "10g", c: "accent2", size: 12.5, b: true}, {vec: [[144.3, 84.7], [182.4, 62.7]], c: "accent", w: 2.2}, {text: [193.7, 57.2], t: "P", c: "accent", size: 12.5, b: true}, {vec: [[149.3, 93.4], [171.8, 80.4]], c: "danger", w: 2.2}, {text: [172.9, 98.3], t: "F", c: "danger", size: 12, b: true}, {poly: [[290, 175], [520, 175], [520, 42.2]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [290, 175, 30, 0, 30], label: "30°", c: "accent3"}, {poly: [[387.7, 118.6], [422.3, 98.6], [409.3, 76.1], [374.7, 96.1]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {vec: [[392, 86.1], [375, 56.6]], c: "text2", w: 2.2}, {text: [367.5, 45.4], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[405, 108.6], [405, 148.6]], c: "accent2", w: 2.2}, {text: [405, 161.6], t: "10g", c: "accent2", size: 12.5, b: true}, {vec: [[414.3, 84.7], [452.4, 62.7]], c: "accent", w: 2.2}, {text: [463.7, 57.2], t: "P", c: "accent", size: 12.5, b: true}, {vec: [[381.2, 107.3], [353.5, 123.3]], c: "danger", w: 2.2}, {text: [340.5, 129.8], t: "F", c: "danger", size: 12.5, b: true}, {text: [130, 195], t: "least P", c: "text2", size: 11}, {text: [400, 195], t: "greatest P", c: "text2", size: 11}], cap: "Friction changes direction: up the plane for the least $P$, down it for the greatest."}],
              ["$F_{\\max} = 0.2 \\times 10g\\cos 30° = 16.9\\ldots$", "M1 A1", ""],
              ["Least $P$ (about to slide down): $P + F_{\\max} = 10g\\sin 30°$", "M1 A1", "Friction acts up the plane"],
              ["$P = 32.0$", "A1", "Accept 32"],
              ["Greatest $P$ (about to slide up): $P = 10g\\sin 30° + F_{\\max}$", "M1", "Friction acts down the plane"],
              ["$P = 66.0$", "A1", "Accept 66"],
              ["$32 \\le P \\le 66$", "A1", "awrt; both ends"]] },
          { v: "B", t: "Does it stay at rest?", m: 6,
            q: "A toolbox of mass 2.4 kg is placed on a roof inclined at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{5}{12}$. The coefficient of friction between the toolbox and the roof is 0.6. The toolbox is modelled as a particle. (a) Determine whether the toolbox stays at rest. (4) (b) Find the magnitude of the friction force on it. (1) (c) State how your answer to (a) would change for a toolbox of twice the mass. (1)",
            steps: [
              ["(a) Friction needed: $2.4g\\sin\\alpha = 9.04\\ldots$", "M1 A1", "5, 12, 13 triangle"],
              ["Greatest friction: $0.6 \\times 2.4g\\cos\\alpha = 13.0\\ldots$", "M1", ""],
              ["$9.04\\ldots < 13.0\\ldots$, so it stays at rest", "A1", "Comparison and conclusion"],
              ["(b) 9.0 N", "B1ft", "9.0 or 9.05: the friction needed, not $\\mu R$"],
              ["(c) No change: both forces are proportional to the mass", "B1", "Or: $\\tan\\alpha < \\mu$ does not contain the mass"]],
            trap: "The friction force is not 13.0 N: that is only the greatest value it could have." },
          { v: "C", t: "Measure the coefficient of friction", m: 8,
            q: "In an experiment a wooden block is placed on a plank and one end of the plank is slowly raised. The block is on the point of sliding when the plank is at 22° to the horizontal. (a) Show that the coefficient of friction between the block and the plank is $\\tan 22°$. (4) (b) The plank is then fixed at 35° to the horizontal and the block is released from rest. Find its acceleration. (4)",
            steps: [
              ["(a) $R = mg\\cos 22°$", "B1", ""],
              ["$F = mg\\sin 22°$", "M1", "Equilibrium along the plank"],
              ["On the point of sliding: $mg\\sin 22° = \\mu mg\\cos 22°$", "M1", "$F = \\mu R$"],
              ["$\\mu = \\frac{\\sin 22°}{\\cos 22°} = \\tan 22°$", "A1*", ""],
              ["(b) $mg\\sin 35° - \\tan 22° \\times mg\\cos 35° = ma$", "M1 A1 A1", "New angle, same $\\mu$"],
              ["$a = 2.4$ m s$^{-2}$", "A1", "2.4 or 2.38"]] }
        ] }
    ],
    practice: [
      [1, 4, "A brick is at rest on a rough plane inclined at 18° to the horizontal and is on the point of sliding down. Find the coefficient of friction between the brick and the plane.",
        ["M1: $F = mg\\sin 18°$", "M1: $R = mg\\cos 18°$", "M1: $F = \\mu R$", "A1: 0.32 (0.32 or 0.325)"], {arch: "m.friction-statics"}],
      [1, 4, "A box of mass 3 kg is at rest on a rough horizontal floor. The coefficient of friction between the box and the floor is 0.45. A horizontal force of 10 N is applied to the box. Determine whether the box moves, and state the magnitude of the friction force on it.",
        ["M1: $0.45 \\times 3g$", "A1: 13.2 N (13 or 13.2)", "A1: $10 < 13.2$, so the box does not move", "B1: friction is 10 N"], {arch: "m.friction-statics"}],
      [2, 8, "A parcel slides down a chute inclined at 10° to the horizontal. At the top of the chute its speed is 6 m s$^{-1}$. The coefficient of friction between the parcel and the chute is 0.25. The parcel is modelled as a particle.", [], { parts: [
        [4, "Find the deceleration of the parcel.", ["B1: $R = mg\\cos 10°$", "M1: $mg\\sin 10° - 0.25mg\\cos 10° = ma$", "A1: correct equation", "A1: 0.71 m s$^{-2}$ (0.71 or 0.711)"]],
        [2, "Find the distance it moves before it stops, given that the chute is long enough.", ["M1: $0 = 6^2 - 2 \\times 0.711s$", "A1: 25 m (25 or 25.3)"]],
        [2, "Explain why the parcel stays at rest after it stops.", ["M1: compares $mg\\sin 10°$ with $0.25mg\\cos 10°$, or $\\tan 10° = 0.176$ with 0.25", "A1: the greatest friction is more than the part of the weight down the chute, so friction can balance it"]]],
        arch: "m.inclined-plane"}],
      [2, 7, "A particle slides down a line of greatest slope of a rough plane inclined at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{8}{15}$. The coefficient of friction between the particle and the plane is $\\mu$.", [], { parts: [
        [5, "Show that the acceleration of the particle is $\\frac{g}{17}(8 - 15\\mu)$.", ["B1: $R = \\frac{15}{17}mg$", "M1: $F = \\mu R$", "M1: $mg\\sin\\alpha - F = ma$", "A1: $\\frac{8}{17}mg - \\frac{15}{17}\\mu mg = ma$", "A1*: divides by $m$ to reach the printed answer"]],
        [2, "Given that the acceleration is $\\frac{g}{5}$, find the exact value of $\\mu$.", ["M1: $8 - 15\\mu = \\frac{17}{5}$", "A1: $\\mu = \\frac{23}{75}$"]]],
        arch: "m.inclined-plane"}],
      [2, 10, "The figure shows a sack of mass 12 kg on a rough plane inclined at an angle $\\alpha$ to the horizontal, where $\\tan\\alpha = \\frac{3}{4}$. The coefficient of friction between the sack and the plane is $\\frac{1}{3}$. The sack is pulled from rest up a line of greatest slope by a force of 130 N parallel to the plane.", [], { parts: [
        [5, "Find the acceleration of the sack.", ["B1: $R = 12g\\cos\\alpha = 94.08$", "M1: $F = \\frac{1}{3}R = 31.36$", "M1: $130 - 12g\\sin\\alpha - F = 12a$", "A1: correct equation", "A1: 2.3 m s$^{-2}$ (2.3 or 2.34)"]],
        [5, "After 2 seconds the force is removed. Find how much further up the plane the sack moves.", ["B1ft: speed $2.34 \\times 2 = 4.68$", "M1: $-12g\\sin\\alpha - F = 12a'$", "A1: $a' = -8.49\\ldots$", "M1: $0 = 4.68^2 - 2 \\times 8.49\\ldots s$", "A1: 1.3 m (1.3 or 1.29)"]]],
        arch: "m.inclined-plane", fig: {w: 400, h: 240, items: [{poly: [[40, 225], [310, 225], [310, 22.5]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [40, 225, 36, 0, 36.9], label: "α", c: "accent3"}, {poly: [[128, 159], [168, 129], [148.8, 103.4], [108.8, 133.4]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [138.4, 131.2], t: "12 kg", c: "text", size: 11.5, b: true}, {vec: [[158.4, 116.2], [206.4, 80.2]], c: "accent", w: 2.2}, {text: [224.4, 72.4], t: "130 N", c: "accent", size: 12.5, b: true}]}}],
      [3, 10, "A particle is projected with speed $u$ up a line of greatest slope of a rough plane inclined at an angle $\\alpha$ to the horizontal. The coefficient of friction between the particle and the plane is $\\mu$, where $\\mu < \\tan\\alpha$. The particle comes to rest and then slides back to its starting point, arriving with speed $v$.", [], { parts: [
        [7, "Show that $v^2 = \\frac{u^2(\\tan\\alpha - \\mu)}{\\tan\\alpha + \\mu}$.", ["M1: up: deceleration from $mg\\sin\\alpha + \\mu mg\\cos\\alpha = ma_1$", "A1: $a_1 = g(\\sin\\alpha + \\mu\\cos\\alpha)$", "M1: down: $mg\\sin\\alpha - \\mu mg\\cos\\alpha = ma_2$", "A1: $a_2 = g(\\sin\\alpha - \\mu\\cos\\alpha)$", "M1: $s = \\frac{u^2}{2a_1}$ and $v^2 = 2a_2s$", "A1: $v^2 = \\frac{u^2(\\sin\\alpha - \\mu\\cos\\alpha)}{\\sin\\alpha + \\mu\\cos\\alpha}$", "A1*: divides top and bottom by $\\cos\\alpha$"]],
        [3, "Given that $\\tan\\alpha = \\frac{3}{4}$ and $v = \\frac{1}{2}u$, find the value of $\\mu$.", ["M1: $\\frac{1}{4} = \\frac{0.75 - \\mu}{0.75 + \\mu}$", "A1: $0.75 + \\mu = 3 - 4\\mu$", "A1: $\\mu = 0.45$"]]],
        arch: "m.inclined-plane"}],
      [3, 9, "The figure shows a particle of mass 5 kg on a rough plane inclined at 20° to the horizontal. The coefficient of friction between the particle and the plane is 0.3. A horizontal force of magnitude $P$ newtons, acting in the vertical plane that contains a line of greatest slope, holds the particle in equilibrium. Find the range of possible values of $P$.",
        ["M1: $R = 5g\\cos 20° + P\\sin 20°$", "A1: correct equation", "M1: least $P$: $P\\cos 20° + 0.3R = 5g\\sin 20°$", "A1: correct equation, with friction up the plane", "A1: $P = 2.8$ (2.8 or 2.83)", "M1: greatest $P$: $P\\cos 20° = 5g\\sin 20° + 0.3R$", "A1: correct equation, with friction down the plane", "A1: $P = 37$ (37 or 36.5)", "A1: $2.8 \\le P \\le 37$ (awrt)"], {arch: "m.friction-statics", fig: {w: 440, h: 210, items: [{poly: [[100, 190], [400, 190], [400, 80.8]], fill: "muted", alpha: 0.12, c: "text2", w: 1.6}, {arc: [100, 190, 50, 0, 20], label: "20°", c: "accent3"}, {poly: [[211.5, 149.4], [258.5, 132.3], [247.5, 102.2], [200.6, 119.3]], fill: "accent", alpha: 0.25, c: "accent", w: 1.6}, {text: [229.5, 125.8], t: "5 kg", c: "text", size: 11.5, b: true}, {vec: [[141, 134.4], [206, 134.4]], c: "accent", w: 2.2}, {text: [126, 134.4], t: "P", c: "accent", size: 12.5, b: true}]}}],
      [3, 8, "After an accident on a straight horizontal road, the police measure a skid mark 24 m long. The car skidded with its wheels locked until it stopped. The coefficient of friction between the tyres and the road was 0.7. The speed limit on the road is 50 km h$^{-1}$. The car is modelled as a particle.", [], { parts: [
        [6, "Determine whether the car was moving faster than the speed limit when the skid began.", ["M1: $F = 0.7mg$", "M1: $-0.7mg = ma$", "A1: $a = -6.86$", "M1: $0 = u^2 - 2 \\times 6.86 \\times 24$", "A1: $u = 18.1\\ldots$ m s$^{-1}$", "A1: 65 km h$^{-1}$, which is more than 50, so yes"]],
        [2, "The road in fact sloped gently downwards in the direction of motion. State, with a reason, how using this fact would change the estimate of the speed.", ["B1: a lower estimate of the speed", "B1: part of the weight acts down the slope, and $R$ is smaller, so the deceleration is less and a smaller speed gives the same skid length"]]],
        arch: "m.inclined-plane"}]
    ]
  };

  /* ================= M9.1 Moments ================= */
  L["M9.1"] = {
    archetypes: [
      { id: "m.moments",
        rules: [
          "Draw the ladder with every force: weight at the centre, normal reactions at right angles to the ground and the wall, friction where a surface is rough. A smooth wall gives no friction.",
          "Moment = force × perpendicular distance. Take moments about the foot $A$: two unknown forces act there and drop out.",
          "Then resolve vertically and horizontally. Three equations are enough for three unknowns.",
          "On the point of slipping: $F = \\mu R$. In general: $F \\le \\mu R$, which gives a least value of $\\mu$.",
          "For a ladder of length $2a$ at $\\theta$ to the ground: a vertical force at distance $d$ from $A$ has moment $W d\\cos\\theta$; a horizontal one has moment $S d\\sin\\theta$."],
        traps: [
          {text: "Swapping $\\sin$ and $\\cos$ in the moments. Check with $\\theta = 90°$: a vertical ladder's weight must have zero moment about $A$."},
          {text: "Writing $F = \\mu R$ when the ladder is not on the point of slipping."},
          {text: "Leaving the distance out of a term, or adding a force to a moment. Every term in the equation needs a distance."}],
        variations: [
          { v: "A", t: "A uniform ladder against a smooth wall", m: 8,
            q: "The figure shows a uniform ladder $AB$, of mass 20 kg and length 5 m, resting in equilibrium with $A$ on rough horizontal ground and $B$ against a smooth vertical wall. The ladder is in a vertical plane perpendicular to the wall and makes an angle of 65° with the ground. The ladder is modelled as a rod. (a) Find the magnitude of the force of the wall on the ladder. (4) (b) Find the least possible value of the coefficient of friction between the ladder and the ground. (4)",
            fig: {w: 360, h: 245, items: [{line: [[40, 225], [172.3, 225]], c: "text2", w: 2}, {line: [[172.3, 225], [172.3, 20]], c: "text2", w: 2}, {poly: [[172.3, 20], [184.3, 20], [184.3, 225], [172.3, 225]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[90, 225], [170.3, 52.8]], c: "accent", w: 5}, {arc: [90, 225, 34, 0, 65], label: "65°", c: "accent3"}, {text: [76, 217], t: "A", c: "text", size: 12, b: true}, {text: [156.3, 44.8], t: "B", c: "text", size: 12, b: true}]},
            steps: [
              ["(a) About $A$: $20g \\times 2.5\\cos 65° = S \\times 5\\sin 65°$", "M1 A1 A1", "M1 for two moments; A1 for each side", {w: 360, h: 262, items: [{line: [[40, 225], [172.3, 225]], c: "text2", w: 2}, {line: [[172.3, 225], [172.3, 20]], c: "text2", w: 2}, {poly: [[172.3, 20], [184.3, 20], [184.3, 225], [172.3, 225]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[90, 225], [170.3, 52.8]], c: "accent", w: 5}, {arc: [90, 225, 34, 0, 65], label: "65°", c: "accent3"}, {vec: [[90, 225], [90, 177]], c: "text2", w: 2.2}, {text: [90, 164], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[170.3, 52.8], [120.3, 52.8]], c: "text2", w: 2.2}, {text: [105.3, 52.8], t: "S", c: "text2", size: 12.5, b: true}, {vec: [[130.1, 138.9], [130.1, 170.9]], c: "accent2", w: 2.2}, {text: [130.1, 183.9], t: "20g", c: "accent2", size: 12.5, b: true}, {vec: [[90, 225], [134, 225]], c: "danger", w: 2.2}, {text: [116, 239], t: "F", c: "danger", size: 12, b: true}]}],
              ["$S = 46$ N", "A1", "46 or 45.7"],
              ["(b) Vertically: $R = 20g$", "B1", ""],
              ["Horizontally: $F = S = 45.6\\ldots$", "B1ft", "Friction acts towards the wall"],
              ["$F \\le \\mu R$: $\\mu \\ge \\frac{45.6\\ldots}{196}$", "M1", ""],
              ["Least $\\mu = 0.23$", "A1", "0.23 or 0.233"]] },
          { v: "B", t: "How far can the man climb?", m: 9,
            q: "A uniform ladder $AB$, of mass 18 kg and length 6 m, has $A$ on rough horizontal ground and $B$ against a smooth vertical wall. The coefficient of friction between the ladder and the ground is 0.35. The ladder makes an angle $\\theta$ with the ground, where $\\tan\\theta = 2$, in a vertical plane perpendicular to the wall. A man of mass 72 kg climbs the ladder. The ladder is modelled as a rod and the man as a particle. (a) Find how far along the ladder from $A$ the man can climb before it is on the point of slipping. (8) (b) State how the ladder being modelled as a rod is used. (1)",
            steps: [
              ["(a) Man at distance $x$ from $A$. Vertically: $R = 18g + 72g = 90g$", "B1", "", {w: 360, h: 262, items: [{line: [[40, 225], [177, 225]], c: "text2", w: 2}, {line: [[177, 225], [177, 20]], c: "text2", w: 2}, {poly: [[177, 20], [189, 20], [189, 225], [177, 225]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[90, 225], [175, 55.1]], c: "accent", w: 5}, {arc: [90, 225, 34, 0, 63.4], label: "θ", c: "accent3"}, {circle: [149.7, 88.5, 7], fill: "accent2", alpha: 0.7, c: "accent2"}, {vec: [[90, 225], [90, 177]], c: "text2", w: 2.2}, {text: [90, 164], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[175, 55.1], [125, 55.1]], c: "text2", w: 2.2}, {text: [110, 55.1], t: "S", c: "text2", size: 12.5, b: true}, {vec: [[132.5, 140], [132.5, 172]], c: "accent2", w: 2.2}, {text: [132.5, 185], t: "18g", c: "accent2", size: 12.5, b: true}, {vec: [[90, 225], [134, 225]], c: "danger", w: 2.2}, {text: [116, 239], t: "F", c: "danger", size: 12, b: true}, {vec: [[153.7, 97.5], [153.7, 129.5]], c: "accent2", w: 2.2}, {text: [153.7, 142.5], t: "72g", c: "accent2", size: 12.5, b: true}]}],
              ["On the point of slipping: $F = 0.35 \\times 90g = 31.5g$", "M1", ""],
              ["Horizontally: $S = F = 31.5g$", "B1", ""],
              ["About $A$: $18g \\times 3\\cos\\theta + 72g \\times x\\cos\\theta = S \\times 6\\sin\\theta$", "M1 A1 A1", "Three moments"],
              ["Divide by $g\\cos\\theta$: $54 + 72x = 31.5 \\times 6 \\times 2$", "M1", "$\\tan\\theta = 2$"],
              ["$x = 4.5$ m", "A1", ""],
              ["(b) The ladder does not bend, so the angle and the distances do not change when the man climbs", "B1", "Or: it has no thickness"]] },
          { v: "C", t: "A load at the top, in letters", m: 10,
            q: "A uniform rod $AB$, of mass $M$ and length $2a$, rests with $A$ on rough horizontal ground and $B$ against a smooth vertical wall. A particle of mass $M$ is attached to the rod at $B$. The rod is in equilibrium in a vertical plane perpendicular to the wall, at an angle $\\theta$ to the ground. The coefficient of friction between the rod and the ground is $\\mu$. (a) Show that $\\mu \\ge \\frac{3}{4}\\cot\\theta$. (6) (b) Given that $\\tan\\theta = \\frac{12}{5}$, find, in terms of $M$ and $g$, the magnitude of the resultant force of the ground on the rod. (4)",
            steps: [
              ["(a) About $A$: $Mg \\times a\\cos\\theta + Mg \\times 2a\\cos\\theta = S \\times 2a\\sin\\theta$", "M1 A1", "The particle acts at $B$"],
              ["$S = \\frac{3}{2}Mg\\cot\\theta$", "A1", ""],
              ["$R = 2Mg$ and $F = S$", "B1", "Resolving both ways"],
              ["$F \\le \\mu R$: $\\frac{3}{2}Mg\\cot\\theta \\le 2\\mu Mg$", "M1", "Not limiting, so an inequality"],
              ["$\\mu \\ge \\frac{3}{4}\\cot\\theta$", "A1*", ""],
              ["(b) $F = \\frac{3}{2}Mg \\times \\frac{5}{12} = \\frac{5}{8}Mg$", "B1", ""],
              ["$\\sqrt{(2Mg)^2 + \\left(\\frac{5}{8}Mg\\right)^2}$", "M1 A1ft", "The ground gives two forces, $R$ and $F$, at right angles"],
              ["$= 2.1Mg$", "A1", "awrt $2.1Mg$, or $\\frac{\\sqrt{281}}{8}Mg$"]] },
          { v: "D", t: "Rough wall and rough ground", m: 10,
            q: "A uniform ladder $AB$, of weight $W$ and length $2a$, rests with $A$ on rough horizontal ground and $B$ against a rough vertical wall, in a vertical plane perpendicular to the wall. The coefficient of friction is $\\frac{1}{2}$ at the ground and $\\frac{1}{3}$ at the wall. The ladder is on the point of slipping at both ends, and makes an angle $\\theta$ with the ground. (a) Find the normal reactions at $A$ and at $B$ in terms of $W$. (5) (b) Find the value of $\\theta$. (5)",
            steps: [
              ["(a) Horizontally: $S = \\frac{1}{2}R$", "M1 A1", "$F = \\mu R$ at the ground", {w: 380, h: 262, items: [{line: [[40, 225], [268.2, 225]], c: "text2", w: 2}, {line: [[268.2, 225], [268.2, 20]], c: "text2", w: 2}, {poly: [[268.2, 20], [280.2, 20], [280.2, 225], [268.2, 225]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[90, 225], [266.2, 77.2]], c: "accent", w: 5}, {arc: [90, 225, 34, 0, 40], label: "θ", c: "accent3"}, {vec: [[90, 225], [90, 177]], c: "text2", w: 2.2}, {text: [90, 164], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[266.2, 77.2], [216.2, 77.2]], c: "text2", w: 2.2}, {text: [201.2, 77.2], t: "S", c: "text2", size: 12.5, b: true}, {vec: [[178.1, 151.1], [178.1, 183.1]], c: "accent2", w: 2.2}, {text: [178.1, 196.1], t: "W", c: "accent2", size: 12.5, b: true}, {vec: [[90, 225], [134, 225]], c: "danger", w: 2.2}, {text: [116, 239], t: "F", c: "danger", size: 12, b: true}, {vec: [[266.2, 77.2], [266.2, 37.2]], c: "danger", w: 2.2}, {text: [250, 42], t: "F′", c: "danger", size: 12.5, b: true}], cap: "$B$ is about to slip down, so the friction $F′$ at the wall acts upwards."}],
              ["Vertically: $R + \\frac{1}{3}S = W$", "M1", "Friction at the wall acts upwards"],
              ["$R = \\frac{6W}{7}$", "A1", ""],
              ["$S = \\frac{3W}{7}$", "A1", ""],
              ["(b) About $A$: $W \\times a\\cos\\theta = S \\times 2a\\sin\\theta + \\frac{1}{3}S \\times 2a\\cos\\theta$", "M1 A1 A1", "Both forces at $B$ have moments"],
              ["Divide by $Wa\\cos\\theta$: $1 = \\frac{6}{7}\\tan\\theta + \\frac{2}{7}$", "M1", ""],
              ["$\\tan\\theta = \\frac{5}{6}$, $\\theta = 39.8°$", "A1", "Accept 40°"]] }
        ] },
      { id: "m.moments-string-peg", title: "Rods held by a peg, a string or a hinge", match: "peg|rail|string|hinge|rope",
        rules: [
          "A smooth peg or rail pushes at RIGHT ANGLES to the rod, so its moment is force × distance along the rod.",
          "A string at an angle $\\beta$ to the rod: moment $T d\\sin\\beta$. If it is at right angles to the rod, just $Td$.",
          "At a hinge there are two unknown parts, $X$ horizontal and $Y$ vertical. Take moments about the hinge first.",
          "Then resolve horizontally and vertically for $X$ and $Y$; the force at the hinge is $\\sqrt{X^2 + Y^2}$.",
          "A peg at an angle: its force has a part along the ground too, and that is what friction must balance."],
        traps: [
          {text: "Drawing the reaction at a peg vertically instead of at right angles to the rod."},
          {text: "Taking the force at a hinge to be along the rod. In general it is not."},
          {text: "Using $T$ in place of $T\\sin\\beta$ in the moment of a string at an angle."}],
        variations: [
          { v: "A", t: "A rod resting on a smooth peg", m: 9,
            q: "The figure shows a uniform rod $AB$, of weight 60 N and length 4 m, resting in equilibrium with $A$ on rough horizontal ground and with the point $C$ of the rod in contact with a small smooth peg, where $AC = 3$ m. The rod is at an angle $\\theta$ to the ground, where $\\cos\\theta = \\frac{4}{5}$. Find (a) the magnitude of the force of the peg on the rod, (3) (b) the least possible value of the coefficient of friction between the rod and the ground. (6)",
            fig: {w: 430, h: 245, items: [{line: [[40, 215], [400, 215]], c: "text2", w: 2}, {line: [[70, 215], [310, 35]], c: "accent", w: 5}, {circle: [254, 87, 5], fill: "text2", alpha: 0.8, c: "text2"}, {arc: [70, 215, 40, 0, 36.9], label: "θ", c: "accent3"}, {text: [56, 205], t: "A", c: "text", size: 12, b: true}, {text: [323, 31], t: "B", c: "text", size: 12, b: true}, {text: [268, 95], t: "C", c: "text2", size: 12, b: true}]},
            steps: [
              ["(a) About $A$: $S \\times 3 = 60 \\times 2\\cos\\theta$", "M1 A1", "$S$ is at right angles to the rod", {w: 430, h: 245, items: [{line: [[40, 215], [400, 215]], c: "text2", w: 2}, {line: [[70, 215], [310, 35]], c: "accent", w: 5}, {circle: [254, 87, 5], fill: "text2", alpha: 0.8, c: "text2"}, {arc: [70, 215, 40, 0, 36.9], label: "θ", c: "accent3"}, {vec: [[70, 215], [70, 165]], c: "text2", w: 2.2}, {text: [70, 152], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[70, 215], [120, 215]], c: "danger", w: 2.2}, {text: [100, 229], t: "F", c: "danger", size: 12, b: true}, {vec: [[250, 80], [217, 36]], c: "text2", w: 2.2}, {text: [208, 25.6], t: "S", c: "text2", size: 12.5, b: true}, {vec: [[190, 125], [190, 175]], c: "accent2", w: 2.2}, {text: [190, 188], t: "60", c: "accent2", size: 12.5, b: true}]}],
              ["$S = 32$ N", "A1", ""],
              ["(b) Horizontally: $F = S\\sin\\theta = 32 \\times \\frac{3}{5}$", "M1", "$S$ leans at $\\theta$ from the vertical"],
              ["$F = 19.2$", "A1", ""],
              ["Vertically: $R + S\\cos\\theta = 60$", "M1", ""],
              ["$R = 34.4$", "A1", ""],
              ["$\\mu \\ge \\frac{19.2}{34.4}$", "M1", "$F \\le \\mu R$"],
              ["Least $\\mu = 0.558$", "A1", "awrt 0.56"]] },
          { v: "B", t: "A shelf held by a string", m: 10,
            q: "The figure shows a uniform shelf $AB$, of mass 5 kg and length 1.2 m, with the end $A$ freely hinged to a vertical wall. The shelf is held horizontal by a light string from $B$ to a point on the wall above $A$. The string makes an angle of 30° with the shelf. A pot of mass 3 kg stands on the shelf 0.9 m from $A$. The pot is modelled as a particle. Find (a) the tension in the string, (4) (b) the magnitude and direction of the force of the hinge on the shelf. (6)",
            fig: {w: 380, h: 230, items: [{line: [[80, 20], [80, 215]], c: "text2", w: 2}, {poly: [[68, 20], [80, 20], [80, 215], [68, 215]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[80, 170], [330, 170]], c: "accent", w: 6}, {line: [[330, 170], [80, 25.7]], c: "text2", w: 1.8}, {arc: [330, 170, 30, 150, 180], label: "30°", c: "accent3"}, {text: [56, 170], t: "A", c: "text", size: 12, b: true}, {text: [345, 170], t: "B", c: "text", size: 12, b: true}, {poly: [[255.5, 167], [279.5, 167], [276.5, 146], [258.5, 146]], fill: "accent2", alpha: 0.4, c: "accent2", w: 1.6}, {line: [[80, 194], [267.5, 194]], c: "muted", w: 1.2, arrow: "both"}, {text: [173.8, 206], t: "0.9 m", c: "text2", size: 11}]},
            steps: [
              ["(a) About $A$: $T \\times 1.2\\sin 30° = 5g \\times 0.6 + 3g \\times 0.9$", "M1 A1 A1", "Only the vertical part of $T$ has a moment about $A$", {w: 380, h: 230, items: [{line: [[80, 20], [80, 215]], c: "text2", w: 2}, {poly: [[68, 20], [80, 20], [80, 215], [68, 215]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[80, 170], [330, 170]], c: "accent", w: 6}, {line: [[330, 170], [80, 25.7]], c: "text2", w: 1.8}, {arc: [330, 170, 30, 150, 180], label: "30°", c: "accent3"}, {vec: [[330, 170], [278, 140]], c: "accent", w: 2.2}, {text: [296, 128], t: "T", c: "accent", size: 12, b: true}, {vec: [[205, 170], [205, 208]], c: "accent2", w: 2.2}, {text: [205, 221], t: "5g", c: "accent2", size: 12.5, b: true}, {vec: [[267.5, 170], [267.5, 208]], c: "accent2", w: 2.2}, {text: [267.5, 221], t: "3g", c: "accent2", size: 12.5, b: true}, {vec: [[80, 170], [122, 170]], c: "text2", w: 2.2}, {text: [110, 183], t: "X", c: "text2", size: 12, b: true}, {vec: [[80, 170], [80, 128]], c: "text2", w: 2.2}, {text: [93, 136], t: "Y", c: "text2", size: 12, b: true}]}],
              ["$T = 93$ N", "A1", "93 or 93.1"],
              ["(b) Horizontally: $X = T\\cos 30° = 80.6\\ldots$", "M1 A1ft", "Away from the wall"],
              ["Vertically: $Y + T\\sin 30° = 8g$, $Y = 31.85$", "M1 A1", ""],
              ["$\\sqrt{80.6\\ldots^2 + 31.85^2} = 87$ N", "A1", "87 or 86.7"],
              ["$\\tan^{-1}\\frac{31.85}{80.6\\ldots} = 22°$ above the horizontal, away from the wall", "A1", "awrt 22°"]] },
          { v: "C", t: "A hinged rod with a string at right angles", m: 9,
            q: "The figure shows a uniform rod $AB$, of weight $W$ and length $2a$, freely hinged to a fixed point at $A$. The rod is held in equilibrium at 30° above the horizontal by a light string attached at $B$. The string is in the same vertical plane as the rod and at right angles to it. (a) Show that the tension in the string is $\\frac{\\sqrt{3}}{4}W$. (3) (b) Find the exact magnitude of the force of the hinge on the rod. (6)",
            fig: {w: 360, h: 235, items: [{line: [[80, 190], [287.8, 70]], c: "accent", w: 5}, {line: [[287.8, 70], [242.8, -7.9]], c: "text2", w: 1.8}, {line: [[80, 190], [190, 190]], c: "muted", dash: true, w: 1}, {arc: [80, 190, 60, 0, 30], label: "30°", c: "accent3"}, {pt: [80, 190], r: 4, c: "text2"}, {rangle: [[287.8, 70], [183.9, 130], [242.8, -7.9]]}, {text: [66, 196], t: "A", c: "text", size: 12, b: true}, {text: [301.8, 70], t: "B", c: "text", size: 12, b: true}]},
            steps: [
              ["(a) About $A$: $T \\times 2a = W \\times a\\cos 30°$", "M1 A1", "The string is at right angles, so its distance is $2a$", {w: 360, h: 235, items: [{line: [[80, 190], [287.8, 70]], c: "accent", w: 5}, {line: [[287.8, 70], [242.8, -7.9]], c: "text2", w: 1.8}, {line: [[80, 190], [190, 190]], c: "muted", dash: true, w: 1}, {arc: [80, 190, 60, 0, 30], label: "30°", c: "accent3"}, {pt: [80, 190], r: 4, c: "text2"}, {rangle: [[287.8, 70], [183.9, 130], [242.8, -7.9]]}, {vec: [[287.8, 70], [262.8, 26.7]], c: "accent", w: 2.2}, {text: [253.8, 46], t: "T", c: "accent", size: 12, b: true}, {vec: [[183.9, 130], [183.9, 176]], c: "accent2", w: 2.2}, {text: [183.9, 189], t: "W", c: "accent2", size: 12.5, b: true}, {vec: [[80, 190], [120, 190]], c: "text2", w: 2.2}, {text: [108, 203], t: "X", c: "text2", size: 12, b: true}, {vec: [[80, 190], [80, 144]], c: "text2", w: 2.2}, {text: [80, 131], t: "Y", c: "text2", size: 12.5, b: true}]}],
              ["$T = \\frac{1}{2}W \\times \\frac{\\sqrt{3}}{2} = \\frac{\\sqrt{3}}{4}W$", "A1*", ""],
              ["(b) Horizontally: $X = T\\sin 30° = \\frac{\\sqrt{3}}{8}W$", "M1 A1", "The string is at 60° to the horizontal"],
              ["Vertically: $Y = W - T\\cos 30° = \\frac{5}{8}W$", "M1 A1", ""],
              ["$\\sqrt{\\frac{3}{64} + \\frac{25}{64}}\\,W$", "M1", ""],
              ["$= \\frac{\\sqrt{7}}{4}W$", "A1", ""]] }
        ] },
      { id: "m.moments-beam", title: "Horizontal beams: supports, tilting and hanging ropes", match: "beam|plank",
        rules: [
          "Mark each force and its distance on a diagram. Uniform: the weight acts at the middle. Non-uniform: at an unknown distance $x$.",
          "Take moments about a support: its unknown reaction drops out. Then resolve vertically for the other one.",
          "On the point of tilting about $C$: the reaction at every other support is ZERO.",
          "Rope about to break: put its greatest tension into the equation. Check both ends."],
        traps: [
          {text: "Measuring a distance from the end of the beam when the moments are taken about a support."},
          {text: "Keeping both reactions when the beam is about to tilt."},
          {text: "Mixing masses in some terms and weights in others: put $g$ in all of them, or cancel it from all."}],
        variations: [
          { v: "A", t: "Two supports, two reactions", m: 5,
            q: "The figure shows a uniform beam $AB$, of mass 30 kg and length 8 m, resting horizontally on supports at $C$ and $D$, where $AC = 1$ m and $AD = 6$ m. A box of mass 45 kg is on the beam 3 m from $A$. Find the magnitudes of the reactions at $C$ and at $D$.",
            fig: {w: 500, h: 192, items: [{line: [[50, 95], [450, 95]], c: "accent", w: 6}, {text: [36, 95], t: "A", c: "text", size: 12, b: true}, {text: [464, 95], t: "B", c: "text", size: 12, b: true}, {poly: [[100, 98], [91, 114], [109, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [100, 124], t: "C", c: "text2", size: 11, b: true}, {poly: [[350, 98], [341, 114], [359, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [350, 124], t: "D", c: "text2", size: 11, b: true}, {line: [[50, 171], [100, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [75, 183], t: "1 m", c: "text2", size: 11}, {line: [[100, 171], [350, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [225, 183], t: "5 m", c: "text2", size: 11}, {line: [[350, 171], [450, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [400, 183], t: "2 m", c: "text2", size: 11}]},
            steps: [
              ["About $C$: $45g \\times 2 + 30g \\times 3 = 5R_D$", "M1 A1", "Distances from $C$, not from $A$", {w: 500, h: 192, items: [{line: [[50, 95], [450, 95]], c: "accent", w: 6}, {text: [36, 95], t: "A", c: "text", size: 12, b: true}, {text: [464, 95], t: "B", c: "text", size: 12, b: true}, {poly: [[100, 98], [91, 114], [109, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [114, 109], t: "", c: "text2", size: 11, b: true}, {poly: [[350, 98], [341, 114], [359, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [364, 109], t: "", c: "text2", size: 11, b: true}, {vec: [[200, 95], [200, 139]], c: "accent2", w: 2.2}, {text: [200, 152], t: "45g", c: "accent2", size: 12.5, b: true}, {vec: [[250, 95], [250, 139]], c: "accent2", w: 2.2}, {text: [250, 152], t: "30g", c: "accent2", size: 12.5, b: true}, {vec: [[100, 95], [100, 53]], c: "text2", w: 2.2}, {text: [100, 40], t: "R at C", c: "text2", size: 12.5, b: true}, {vec: [[350, 95], [350, 53]], c: "text2", w: 2.2}, {text: [350, 40], t: "R at D", c: "text2", size: 12.5, b: true}, {line: [[50, 171], [100, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [75, 183], t: "1 m", c: "text2", size: 11}, {line: [[100, 171], [200, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [150, 183], t: "2 m", c: "text2", size: 11}, {line: [[200, 171], [250, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [225, 183], t: "1 m", c: "text2", size: 11}, {line: [[250, 171], [350, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [300, 183], t: "2 m", c: "text2", size: 11}, {line: [[350, 171], [450, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [400, 183], t: "2 m", c: "text2", size: 11}]}],
              ["$R_D = 353$ N", "A1", "awrt 350"],
              ["Vertically: $R_C + R_D = 75g$", "M1", "Or moments about $D$"],
              ["$R_C = 382$ N", "A1", "awrt 380"]] },
          { v: "B", t: "About to tilt", m: 8,
            q: "A uniform plank $AB$, of mass 24 kg and length 5 m, rests horizontally on supports at $A$ and at $C$, where $AC = 3.5$ m. A man of mass 60 kg walks along the plank from $A$ towards $B$. (a) Find how far he can walk from $A$ before the plank is on the point of tilting. (4) (b) Find the least mass that must be placed at $A$ so that he can walk to $B$. (3) (c) State how you have modelled the man. (1)",
            steps: [
              ["(a) On the point of tilting about $C$, so the reaction at $A$ is zero", "M1", "The key idea", {w: 500, h: 192, items: [{line: [[50, 95], [450, 95]], c: "accent", w: 6}, {text: [36, 95], t: "A", c: "text", size: 12, b: true}, {text: [464, 95], t: "B", c: "text", size: 12, b: true}, {poly: [[330, 98], [321, 114], [339, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [344, 109], t: "", c: "text2", size: 11, b: true}, {vec: [[250, 95], [250, 139]], c: "accent2", w: 2.2}, {text: [250, 152], t: "24g", c: "accent2", size: 12.5, b: true}, {vec: [[362, 95], [362, 139]], c: "accent2", w: 2.2}, {text: [362, 152], t: "60g", c: "accent2", size: 12.5, b: true}, {vec: [[330, 95], [330, 53]], c: "text2", w: 2.2}, {text: [330, 40], t: "R at C", c: "text2", size: 12.5, b: true}, {line: [[50, 171], [250, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [150, 183], t: "2.5 m", c: "text2", size: 11}, {line: [[250, 171], [330, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [290, 183], t: "1 m", c: "text2", size: 11}, {line: [[330, 171], [450, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [390, 183], t: "1.5 m", c: "text2", size: 11}]}],
              ["About $C$: $24g \\times 1 = 60g \\times d$", "M1 A1", "The centre of the plank is 1 m from $C$"],
              ["$d = 0.4$, so 3.9 m from $A$", "A1", ""],
              ["(b) About $C$: $mg \\times 3.5 + 24g \\times 1 = 60g \\times 1.5$", "M1 A1", "He is at $B$; the reaction at $A$ is zero"],
              ["$m = 18.9$ kg", "A1", "awrt 19"],
              ["(c) As a particle: his weight acts at one point", "B1", ""]] },
          { v: "C", t: "Find the centre of mass", m: 7,
            q: "A non-uniform beam $AB$ has length 6 m and mass $M$ kg. It rests horizontally on supports at $C$ and $D$, where $AC = 1$ m and $AD = 4$ m. When a mass of 12 kg is placed at $A$, the beam is on the point of tilting about $C$. When the 12 kg mass is removed and a mass of 9 kg is placed at $B$, the beam is on the point of tilting about $D$. Find the value of $M$ and the distance of the centre of mass of the beam from $A$.",
            steps: [
              ["Centre of mass $x$ m from $A$. About $C$: $12g \\times 1 = Mg(x - 1)$", "M1 A1", "Reaction at $D$ is zero"],
              ["About $D$: $9g \\times 2 = Mg(4 - x)$", "M1 A1", "Reaction at $C$ is zero"],
              ["Add: $30 = 3M$", "M1", "$x$ cancels"],
              ["$M = 10$", "A1", ""],
              ["$x - 1 = 1.2$, so 2.2 m from $A$", "A1", ""]] },
          { v: "D", t: "Hanging from two ropes that can break", m: 7,
            q: "A uniform beam $AB$, of mass 20 kg and length 4 m, hangs horizontally from two light vertical ropes attached at $A$ and $B$. Each rope breaks if its tension is greater than 250 N. A load of mass 25 kg is attached to the beam at a distance $x$ metres from $A$. Find the range of values of $x$ for which neither rope breaks.",
            steps: [
              ["About $A$: $T_B \\times 4 = 20g \\times 2 + 25gx$", "M1 A1", ""],
              ["$T_B \\le 250$: $392 + 245x \\le 1000$", "M1", "Greatest tension at $B$"],
              ["$x \\le 2.48$", "A1", "awrt 2.48"],
              ["By symmetry (or moments about $B$): $4 - x \\le 2.48$", "M1", "The beam and the ropes are symmetrical"],
              ["$x \\ge 1.52$", "A1", ""],
              ["$1.52 \\le x \\le 2.48$", "A1", "awrt; both ends"]] }
        ] }
    ],
    practice: [
      [1, 2, "A mechanic turns a nut with a spanner. She applies a force of 40 N at a distance of 0.25 m from the centre of the nut, at an angle of 60° to the handle. Find the moment of the force about the centre of the nut.",
        ["M1: $40 \\times 0.25\\sin 60°$", "A1: 8.66 N m (awrt 8.7), or $5\\sqrt{3}$"], {arch: "m.moments-string-peg"}],
      [1, 4, "A seesaw is a uniform plank of mass 12 kg resting on a support at its centre. A child of mass 28 kg sits 1.5 m from the centre. A second child, of mass 35 kg, sits on the other side so that the plank is horizontal and in equilibrium.", [], { parts: [
        [2, "Find the distance of the second child from the centre.", ["M1: $28g \\times 1.5 = 35g \\times d$", "A1: 1.2 m"]],
        [2, "Find the magnitude of the force of the support on the plank.", ["M1: $(28 + 35 + 12)g$", "A1: 740 N (740 or 735)"]]],
        arch: "m.moments-beam"}],
      [2, 6, "The figure shows a uniform plank $AB$, of mass 18 kg and length 6 m, resting horizontally on supports at $C$ and $D$, where $AC = 0.5$ m and $AD = 5$ m. A particle of mass 12 kg is placed on the plank at a distance $x$ metres from $A$. The reactions at $C$ and $D$ are equal.", [], { parts: [
        [2, "Find the magnitude of each reaction.", ["M1: $2R = 18g + 12g$", "A1: 150 N (150 or 147)"]],
        [4, "Find the value of $x$.", ["M1: moments about $A$: $18g \\times 3 + 12gx = 15g \\times 0.5 + 15g \\times 5$", "A1: left side correct", "A1: right side correct", "A1: $x = 2.375$ (accept 2.38)"]]],
        arch: "m.moments-beam", fig: {w: 500, h: 192, items: [{line: [[50, 95], [450, 95]], c: "accent", w: 6}, {text: [36, 95], t: "A", c: "text", size: 12, b: true}, {text: [464, 95], t: "B", c: "text", size: 12, b: true}, {poly: [[83.3, 98], [74.3, 114], [92.3, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [83.3, 124], t: "C", c: "text2", size: 11, b: true}, {poly: [[383.3, 98], [374.3, 114], [392.3, 114]], fill: "text2", alpha: 0.3, c: "text2", w: 1.2}, {text: [383.3, 124], t: "D", c: "text2", size: 11, b: true}, {line: [[50, 171], [83.3, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [66.7, 183], t: "0.5 m", c: "text2", size: 11}, {line: [[83.3, 171], [383.3, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [233.3, 183], t: "4.5 m", c: "text2", size: 11}, {line: [[383.3, 171], [450, 171]], c: "muted", w: 1.2, arrow: "both"}, {text: [416.7, 183], t: "1 m", c: "text2", size: 11}]}}],
      [2, 9, "A uniform ladder $AB$, of mass 24 kg and length 8 m, rests with $A$ on rough horizontal ground and $B$ against a smooth vertical wall. The ladder is at 70° to the ground in a vertical plane perpendicular to the wall. A painter of mass 80 kg stands on the ladder 6 m from $A$. The ladder is in equilibrium.", [], { parts: [
        [2, "Draw a diagram that shows all the forces acting on the ladder.", ["B1: weights $24g$ at the centre and $80g$ nearer to $B$, both vertically downwards", "B1: vertical reaction and friction towards the wall at $A$; one horizontal force at $B$"], {msFig: {w: 360, h: 262, items: [{line: [[40, 225], [158.7, 225]], c: "text2", w: 2}, {line: [[158.7, 225], [158.7, 20]], c: "text2", w: 2}, {poly: [[158.7, 20], [170.7, 20], [170.7, 225], [158.7, 225]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[90, 225], [156.7, 41.8]], c: "accent", w: 5}, {arc: [90, 225, 34, 0, 70], label: "70°", c: "accent3"}, {circle: [136, 78.6, 7], fill: "accent2", alpha: 0.7, c: "accent2"}, {vec: [[90, 225], [90, 177]], c: "text2", w: 2.2}, {text: [90, 164], t: "R", c: "text2", size: 12.5, b: true}, {vec: [[156.7, 41.8], [106.7, 41.8]], c: "text2", w: 2.2}, {text: [91.7, 41.8], t: "S", c: "text2", size: 12.5, b: true}, {vec: [[123.3, 133.4], [123.3, 165.4]], c: "accent2", w: 2.2}, {text: [123.3, 178.4], t: "24g", c: "accent2", size: 12.5, b: true}, {vec: [[90, 225], [134, 225]], c: "danger", w: 2.2}, {text: [116, 239], t: "F", c: "danger", size: 12, b: true}, {vec: [[140, 87.6], [140, 119.6]], c: "accent2", w: 2.2}, {text: [140, 132.6], t: "80g", c: "accent2", size: 12.5, b: true}]}}],
        [4, "Find the magnitude of the force of the wall on the ladder.", ["M1: moments about $A$: $24g \\times 4\\cos 70° + 80g \\times 6\\cos 70° = S \\times 8\\sin 70°$", "A1: left side correct", "A1: right side correct", "A1: 260 N (260 or 257)"]],
        [3, "Find the least possible value of the coefficient of friction between the ladder and the ground.", ["B1: $R = 104g$", "M1: $\\mu \\ge \\frac{256.8\\ldots}{104g}$", "A1: 0.25 (0.25 or 0.252)"]]],
        arch: "m.moments"}],
      [2, 7, "The figure shows a uniform trapdoor $AB$, of mass 14 kg and length 1.6 m, freely hinged at $A$ to a horizontal floor. It is held open at 50° to the floor by a horizontal force of magnitude $P$ newtons applied at $B$. The trapdoor is modelled as a rod.", [], { parts: [
        [3, "Find the value of $P$.", ["M1: moments about $A$: $P \\times 1.6\\sin 50° = 14g \\times 0.8\\cos 50°$", "A1: correct equation", "A1: 58 (58 or 57.6)"]],
        [4, "Find the magnitude and direction of the force of the hinge on the trapdoor.", ["B1ft: horizontal part 57.6 N, vertical part $14g$", "M1: $\\sqrt{57.6^2 + 137.2^2}$", "A1: 150 N (150 or 149)", "A1: 67° above the horizontal (awrt); its horizontal part acts against $P$"]]],
        arch: "m.moments-string-peg", fig: {w: 360, h: 215, items: [{line: [[30, 190], [330, 190]], c: "text2", w: 2}, {line: [[110, 190], [219.3, 59.8]], c: "accent", w: 5}, {arc: [110, 190, 34, 0, 50], label: "50°", c: "accent3"}, {pt: [110, 190], r: 4, c: "text2"}, {text: [98, 204], t: "A", c: "text", size: 12, b: true}, {text: [213.3, 44.8], t: "B", c: "text", size: 12, b: true}, {vec: [[284.3, 59.8], [219.3, 59.8]], c: "accent", w: 2.2}, {text: [299.3, 59.8], t: "P", c: "accent", size: 12.5, b: true}]}}],
      [3, 9, "A uniform rod $AB$, of mass $M$ and length $2a$, has a particle of mass $M$ attached at $B$. The rod rests in equilibrium with $A$ on rough horizontal ground and with the point $C$ of the rod in contact with a small smooth peg, where $AC = \\frac{3}{2}a$. The rod makes an angle $\\theta$ with the ground, where $\\cos\\theta = \\frac{3}{5}$, and is on the point of slipping.", [], { parts: [
        [4, "Show that the force of the peg on the rod has magnitude $\\frac{6}{5}Mg$.", ["M1: moments about $A$ with the peg force at right angles to the rod", "A1: $S \\times \\frac{3}{2}a = \\ldots$", "A1: $\\ldots = Mg \\times a\\cos\\theta + Mg \\times 2a\\cos\\theta$", "A1*: $\\frac{3}{2}S = \\frac{9}{5}Mg$, so $S = \\frac{6}{5}Mg$"]],
        [5, "Find the coefficient of friction between the rod and the ground.", ["M1: $F = S\\sin\\theta$", "A1: $F = \\frac{24}{25}Mg$", "M1: $R = 2Mg - S\\cos\\theta$", "A1: $R = \\frac{32}{25}Mg$", "A1: $\\mu = \\frac{3}{4}$"]]],
        arch: "m.moments-string-peg"}],
      [3, 8, "The figure shows a uniform ladder $AB$, of weight $W$ and length $2a$, resting with $A$ on smooth horizontal ground and $B$ against a smooth vertical wall. The ladder is held in equilibrium at an angle $\\theta$ to the ground, where $\\tan\\theta = 2$, by a light horizontal rope that joins $A$ to the foot of the wall. A man of weight $4W$ stands on the ladder at a distance $x$ from $A$.", [], { parts: [
        [5, "Find, in terms of $W$, $x$ and $a$, the tension in the rope.", ["B1: horizontally, tension $T$ = force of the wall $S$", "M1: moments about $A$", "A1: $W \\times a\\cos\\theta + 4W \\times x\\cos\\theta$", "A1: $= S \\times 2a\\sin\\theta$", "A1: $T = \\frac{W(a + 4x)}{4a}$"]],
        [2, "The rope breaks if its tension is greater than $2W$. Find the greatest distance the man can climb from $A$.", ["M1: $\\frac{a + 4x}{4a} = 2$", "A1: $x = \\frac{7}{4}a$"]],
        [1, "Explain why a rope is needed however low on the ladder the man stands.", ["B1: the ground is smooth, so without the rope no horizontal force at $A$ could balance the force of the wall"]]],
        arch: "m.moments", fig: {w: 360, h: 245, items: [{line: [[40, 225], [177, 225]], c: "text2", w: 2}, {line: [[177, 225], [177, 20]], c: "text2", w: 2}, {poly: [[177, 20], [189, 20], [189, 225], [177, 225]], fill: "muted", alpha: 0.15, c: "muted", w: 0.4}, {line: [[90, 225], [175, 55.1]], c: "accent", w: 5}, {arc: [90, 225, 34, 0, 63.4], label: "θ", c: "accent3"}, {line: [[90, 222], [177, 222]], c: "accent3", w: 2}, {text: [76, 217], t: "A", c: "text", size: 12, b: true}, {text: [161, 47.1], t: "B", c: "text", size: 12, b: true}, {circle: [137, 114, 7], fill: "accent2", alpha: 0.7, c: "accent2"}]}}],
      [3, 7, "A non-uniform ladder $AB$, of weight $W$ and length $2a$, rests with $A$ on rough horizontal ground and $B$ against a smooth vertical wall, in a vertical plane perpendicular to the wall. The coefficient of friction between the ladder and the ground is $\\frac{1}{3}$. The ladder is on the point of slipping when it makes an angle $\\theta$ with the ground, where $\\tan\\theta = 2$. Find, in terms of $a$, the distance of the centre of mass of the ladder from $A$.",
        ["B1: $R = W$", "M1: on the point of slipping, $F = \\frac{1}{3}R$", "A1: $S = F = \\frac{1}{3}W$", "M1: moments about $A$", "A1: $Wd\\cos\\theta = \\frac{1}{3}W \\times 2a\\sin\\theta$", "M1: $d = \\frac{2a}{3}\\tan\\theta$", "A1: $\\frac{4a}{3}$"], {arch: "m.moments"}]
    ]
  };

})();

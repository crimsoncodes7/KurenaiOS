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
            q: "The figure shows the displacement–time graph of a particle moving along a straight line, for $0 \\le t \\le 8$. The curve has its highest point at $t = 4$. The line drawn is the tangent to the curve at $t = 1$; it passes through (0, 1) and (3, 19). (a) State the value of $t$ when the particle is instantaneously at rest, giving a reason. (2) (b) Find the velocity of the particle when $t = 1$. (2) (c) State, with a reason, whether the velocity is positive or negative when $t = 6$. (1)",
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

})();

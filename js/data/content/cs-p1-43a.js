/* Kurenai OS — deep content: AQA Computer Science Paper 1, spec 4.3.1.1
   (graph traversal), 4.3.2.1 (tree traversal) and 4.3.3.1 (Reverse Polish
   ↔ infix) at full A-level depth, with every program in C#. Each topic
   REPLACES the entry cs-algorithms.js carried and keeps its labs. Every way
   AQA has examined them (7517/1, June 2018–2025) is worked in the mark
   scheme's own format — the traversal type of the cycle finder, in-order
   output, the 2024 seven-mark in-order trace and its reversal, and every
   infix → RPN conversion with the reasons RPN is used. Every C# listing
   (BFS with a queue, DFS recursive and with a stack, the three traversals,
   shunting-yard conversion) was compiled and run under .NET 10. */
window.KOS_CONTENT = window.KOS_CONTENT || {};
(function (C) {
/* CC-29: a lazy boot has put a stand-in at every key (js/data/lazy-index.js); a stand-in is not
   an entry this file found, so its exam items are still derived from the worked cards */
var before = Object.keys(C).filter(function (k) { return !(window.KOS && KOS.lazy && KOS.lazy.isStub && KOS.lazy.isStub(C[k])); });

function txt(x, y, t, o) { o = o || {}; return { text: [x, y], t: t, size: o.size || 11, c: o.c || "muted", b: !!o.b, pos: o.pos || "c", off: o.off }; }
function node(x, y, label, col, r) {
  return [{ circle: [x, y, r || 17], fill: col || "accent", alpha: 0.18, c: col || "accent", w: 1.6 }, txt(x, y, label, { b: true, size: 11.5, c: "text" })];
}
function link(x1, y1, x2, y2, o) {
  o = o || {};
  var r = o.r || 17, dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy);
  return { line: [[x1 + dx * r / d, y1 + dy * r / d], [x2 - dx * r / d, y2 - dy * r / d]], c: o.c || "text2", w: 1.6, arrow: o.dir ? true : undefined };
}
function badge(x, y, t, col) { return [{ circle: [x, y, 9], fill: col || "accent2", alpha: 0.9, c: col || "accent2", w: 1 }, txt(x, y, t, { b: true, size: 10, c: "text" })]; }

/* =====================================================================
   4.3.1.1  Simple graph-traversal algorithms
   ===================================================================== */
var G25 = { 1: [80, 60], 2: [200, 30], 3: [200, 120], 7: [80, 150], 6: [330, 75], 4: [470, 60], 5: [580, 60] };
function traversalFig() {
  var it = [];
  [[1, 2], [1, 3], [1, 7], [2, 6], [3, 6], [3, 7], [4, 5]].forEach(function (e) { var a = G25[e[0]], b = G25[e[1]]; it.push(link(a[0], a[1], b[0], b[1])); });
  Object.keys(G25).forEach(function (k) { it = it.concat(node(G25[k][0], G25[k][1], k, +k >= 4 && +k <= 5 ? "line" : "accent")); });
  var bfs = { 1: 1, 2: 2, 3: 3, 7: 4, 6: 5 }, dfs = { 1: 1, 2: 2, 6: 3, 3: 4, 7: 5 };
  Object.keys(bfs).forEach(function (k) { it = it.concat(badge(G25[k][0] - 20, G25[k][1] - 20, String(bfs[k]), "good")); });
  Object.keys(dfs).forEach(function (k) { it = it.concat(badge(G25[k][0] + 20, G25[k][1] - 20, String(dfs[k]), "accent2")); });
  it = it.concat(badge(420, 130, "n", "good"));
  it.push(txt(434, 130, "breadth-first order: 1, 2, 3, 7, 6", { size: 10.5, c: "text2", pos: "e" }));
  it = it.concat(badge(420, 154, "n", "accent2"));
  it.push(txt(434, 154, "depth-first order: 1, 2, 6, 3, 7", { size: 10.5, c: "text2", pos: "e" }));
  it.push(txt(525, 94, "4–5 never reached from 1", { size: 10.5 }));
  return { fig: { w: 640, h: 180, items: it, cap: "A-level 2025's graph traversed from node 1, neighbours taken in list order. Breadth-first spreads out level by level; depth-first runs down one branch (1 → 2 → 6 → 3 → 7) before backtracking." } };
}
C["compsci:4.3.1.1"] = {
  notes: [
    { h: "Graph traversal — the whole topic on one page" },
    { callout: { t: "info", h: "What the specification asks (4.3.1.1)", body: ["Be able to **trace breadth-first and depth-first search** algorithms and describe **typical applications** of both — breadth-first: **shortest path for an unweighted graph**.", "Depth-first: **navigating a maze**."] } },
    { table: { head: ["Question shape", "Command word", "Marks", "Seen in"], rows: [
      ["Name the traversal an algorithm uses", "State", "1", "A-level 2022 Q04.7"],
      ["Trace a recursive depth-first algorithm", "Complete the table", "6", "A-level 2022 Q04.5, 2025 Q03.5 (worked in 4.1.1.16)"],
      ["Purpose of a traversal-based subroutine", "What is the purpose", "1", "A-level 2022 Q04.6 (cycle detection, 4.2.4.1)"],
      ["Applications / comparison of BFS and DFS", "Describe / compare", "1–4", "specification; variations below"]
    ] } },
    { h: "How these notes are organised" },
    { ol: ["**Breadth-first search**.", "**Depth-first search**.", "**Comparing them**.", "**In exam questions**.", "**Exam toolkit**."] },

    { page: "Breadth-first search" },
    traversalFig(),
    { steps: [
      "Mark the start vertex visited and **enqueue** it.",
      "While the queue is not empty: **dequeue** a vertex and process (output) it.",
      "Enqueue each of its neighbours that has not yet been visited, marking each visited as it is enqueued.",
      "Repeat — vertices come out in order of their distance (in edges) from the start."
    ] },
    { code: { lang: "csharp", src: "List<int> Bfs(int start)\n{\n    var order = new List<int>();\n    var visited = new HashSet<int> { start };\n    var q = new Queue<int>();\n    q.Enqueue(start);\n    while (q.Count > 0)\n    {\n        int v = q.Dequeue();\n        order.Add(v);\n        foreach (int n in al[v])\n            if (visited.Add(n)) q.Enqueue(n);     // Add returns false if already visited\n    }\n    return order;\n}\n// al = A-level 2025's adjacency list → Bfs(1) = 1, 2, 3, 7, 6", cap: "Checked by running." } },
    { table: { head: ["Step", "Dequeued (output)", "Neighbours enqueued", "Queue after"], rows: [
      ["0", "—", "1", "[1]"], ["1", "1", "2, 3, 7", "[2, 3, 7]"], ["2", "2", "6 (1 already visited)", "[3, 7, 6]"], ["3", "3", "— (1, 6, 7 visited)", "[7, 6]"], ["4", "7", "—", "[6]"], ["5", "6", "—", "[ ]"]
    ] } },

    { page: "Depth-first search" },
    { code: { lang: "csharp", src: "// recursive: the call stack does the backtracking\nList<int> Dfs(int v, HashSet<int> seen, List<int> order)\n{\n    seen.Add(v);\n    order.Add(v);\n    foreach (int n in al[v])\n        if (!seen.Contains(n)) Dfs(n, seen, order);   // go deep first\n    return order;\n}\n\n// iterative: an explicit stack (neighbours pushed in reverse so they come off in list order)\nList<int> DfsStack(int start)\n{\n    var order = new List<int>(); var seen = new HashSet<int>(); var st = new Stack<int>();\n    st.Push(start);\n    while (st.Count > 0)\n    {\n        int v = st.Pop();\n        if (!seen.Add(v)) continue;\n        order.Add(v);\n        foreach (int n in al[v].Reverse()) if (!seen.Contains(n)) st.Push(n);\n    }\n    return order;\n}\n// both give 1, 2, 6, 3, 7", cap: "Checked by running: the two versions agree." } },
    { worked: { tag: "variation", title: "Trace depth-first from node 1", q: "Trace a recursive depth-first traversal of the 2025 graph (1: 2, 3, 7 · 2: 1, 6 · 3: 1, 6, 7 · 6: 2, 3 · 7: 1, 3) from node 1, taking neighbours in list order. Show the call stack as it backtracks.",
      steps: [
        { m: "Visit 1 → first unvisited neighbour 2 → visit 2 → its first unvisited neighbour is 6 → visit 6.", mk: "1" },
        { m: "From 6: 2 is visited, 3 is not → visit 3. From 3: 1 and 6 visited, 7 not → visit 7.", mk: "1" },
        { m: "7's neighbours 1 and 3 are visited → return to 3 → 6 → 2 → 1; 1's remaining neighbours 3 and 7 are already visited → done.", mk: "1", n: "Stack at the deepest point: 1, 2, 6, 3, 7." }
      ], result: "1, 2, 6, 3, 7" , "fig": {"w":420,"h":224,"items":[{"line":[[146.7252302394685,50.619815808425216],[73.27476976053151,109.38018419157478]],"c":"text2","w":1.6},{"line":[[173.2747697605315,50.619815808425216],[246.7252302394685,109.38018419157478]],"c":"text2","w":1.6},{"line":[[177,40],[343,40]],"c":"text2","w":1.6},{"line":[[73.53475730009274,130.2864155480705],[146.46524269990726,185.7135844519295]],"c":"text2","w":1.6},{"line":[[246.46524269990726,130.2864155480705],[173.53475730009274,185.7135844519295]],"c":"text2","w":1.6},{"line":[[273.2747697605315,109.38018419157478],[346.7252302394685,50.619815808425216]],"c":"text2","w":1.6},{"circle":[160,40,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[160,40],"t":"1","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[60,120,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[60,120],"t":"2","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[260,120,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[260,120],"t":"3","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[160,196,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[160,196],"t":"6","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[360,40,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[360,40],"t":"7","size":11.5,"c":"text","b":true,"pos":"c"}],"cap":"The 2025 graph without 4 and 5 (they cannot be reached from 1)."}, "try": [{"grid":{"cols":["Visited","Node"],"rows":[["1st","3"],["2nd","1"],["3rd","2"],["4th","6"],["5th","7"]],"given":[[0,0],[0,1],[1,0],[2,0],[3,0],[4,0]],"cap":"The same recursive depth-first traversal, starting from node 3 instead. Neighbours in list order."}},{"lab":"graph-traversal"}]} },
    { diagram: "graph-traversal" },

    { page: "Comparing them" },
    { table: { head: [" ", "Breadth-first (BFS)", "Depth-first (DFS)"], rows: [
      ["Structure", "QUEUE (FIFO)", "STACK (LIFO) — or recursion"],
      ["Order", "all neighbours first, then their neighbours: level by level", "one path as deep as possible, then backtrack"],
      ["Typical use (spec)", "SHORTEST PATH (fewest edges) in an UNWEIGHTED graph", "NAVIGATING A MAZE"],
      ["Other uses", "web crawlers, social-network \"degrees of separation\", broadcasting in a network", "cycle detection (2022's G), path existence (2025's IsPath), topological sort, solving puzzles"],
      ["Memory", "can hold a whole level — large for wide graphs", "holds one path — small for wide, shallow graphs"],
      ["Finds", "the path with fewest edges first", "a path, not necessarily the shortest"]
    ] } },
    { worked: { tag: "variation", title: "Fewest edges by BFS", q: "Using breadth-first search from node 1 in the 2025 graph, find a route to node 6 with the fewest edges, and explain why BFS guarantees it.",
      steps: [
        { m: "Record each vertex's PARENT when it is enqueued: 2, 3 and 7 have parent 1; 6 is first discovered from 2.", mk: "1" },
        { m: "Follow parents back from 6: 6 ← 2 ← 1, so the route is 1 → 2 → 6 (two edges).", mk: "1" , "fig": {"w":420,"h":224,"items":[{"line":[[146.7252302394685,50.619815808425216],[73.27476976053151,109.38018419157478]],"c":"accent2","w":2.6},{"line":[[173.2747697605315,50.619815808425216],[246.7252302394685,109.38018419157478]],"c":"text2","w":1.6},{"line":[[177,40],[343,40]],"c":"text2","w":1.6},{"line":[[73.53475730009274,130.2864155480705],[146.46524269990726,185.7135844519295]],"c":"accent2","w":2.6},{"line":[[246.46524269990726,130.2864155480705],[173.53475730009274,185.7135844519295]],"c":"text2","w":1.6},{"line":[[273.2747697605315,109.38018419157478],[346.7252302394685,50.619815808425216]],"c":"text2","w":1.6},{"circle":[160,40,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[160,40],"t":"1","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[60,120,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[60,120],"t":"2","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[260,120,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[260,120],"t":"3","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[160,196,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[160,196],"t":"6","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[360,40,17],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[360,40],"t":"7","size":11.5,"c":"text","b":true,"pos":"c"}],"cap":"1 → 2 → 6: two edges."}},
        { m: "BFS dequeues vertices in order of distance, so the first time a vertex is reached it is by a shortest (fewest-edge) route.", mk: "1", n: "For WEIGHTED graphs use Dijkstra (4.3.6.1) instead." }
      ], result: "1 → 2 → 6" , "try": [{"grid":{"cols":["Vertex","Parent","Edges from 7"],"rows":[["7","","0"],["1","7","1"],["3","7","1"],["2","1","2"],["6","3","2"]],"given":[[0,0],[1,0],[2,0],[3,0],[4,0]],"cap":"Breadth-first from node 7: the vertices in the order they are discovered. Give each one's parent and its distance."}}]} },
    { callout: { t: "miscon", h: "Misconceptions", body: [
      "\"DFS finds the shortest path.\" — it finds A path; only BFS (unweighted) or Dijkstra (weighted) guarantee the shortest.",
      "\"A traversal visits every vertex.\" — only those reachable from the start: 4 and 5 are never reached from 1.",
      "Forgetting to mark vertices visited turns a traversal of a graph with cycles into an infinite loop."
    ] } },

    { page: "In exam questions" },
    { worked: { tag: "exam", title: "Which traversal does G use?", src: "A-level June 2022 · P1 Q04.7 · 1 mark",
      q: "Consider the following subroutine `G`:\n\n```pseudo\nFUNCTION G(V, P)\n  Visited[V] ← True\n  FOR EACH N IN ConnectedNodes[V]\n    IF Visited[N] = False THEN\n      IF G(N, V) = True THEN\n        RETURN True\n      ENDIF\n    ELSE IF N ≠ P THEN\n      RETURN True\n    ENDIF\n  ENDFOR\n  RETURN False\nENDFUNCTION\n```\n\nState the type of graph traversal used in subroutine `G`.",
      steps: [{ m: "Depth-first search;", mk: "1", n: "It recurses into the first unvisited neighbour before trying the next one — the call stack is the DFS stack. Its full trace is worked in 4.1.1.16." }],
      result: "Depth-first" } },
    { worked: { tag: "variation", title: "Applications", q: "Describe one typical application of breadth-first search and one of depth-first search, saying why each traversal suits it.",
      steps: [
        { m: "BFS: finding the shortest route (fewest edges) in an unweighted graph, e.g. the fewest connections between two people in a social network — it explores in order of distance from the start.", mk: "2" },
        { m: "DFS: navigating a maze — it follows one corridor to its end, then backtracks to the last junction, exactly like a person exploring with a stack of decisions.", mk: "2" }
      ], result: "BFS → shortest unweighted path; DFS → maze" } },

    { page: "Exam toolkit" },
    { steps: [
      "**BFS = Queue**, level by level; **DFS = Stack/recursion**, deep then back.",
      "**Trace tables**: keep the queue/stack and the visited set as columns; take neighbours in the order given.",
      "**Applications** (spec wording): BFS → shortest path in an unweighted graph; DFS → navigating a maze.",
      "Recognise DFS in code by a recursive call inside a loop over neighbours."
    ] },
    { callout: { t: "mnemonic", h: "\"Queue Breadth, Stack Depth\"", body: "**B**FS waits in a **Q**ueue like people at a bus stop — first come, first served, spreading outward. **D**FS stacks its decisions and **D**ives." } },
    { callout: { t: "tip", h: "Synoptic links", body: "4.2.2.1 queues and 4.2.3.1 stacks; 4.2.4.1 adjacency lists; 4.1.1.16 recursive DFS traces (2022 Q04.5, 2025 Q03.5); 4.3.6.1 Dijkstra for weighted shortest paths; 4.3.2.1 tree traversals are DFS on a tree." } }
  ],
  flashcards: [
    ["What is a typical application of depth-first search?", "Navigating a maze.", 3],
    ["Traversal used by a recursive cycle finder G(V, P)?", "Depth-first.", 6],
    ["Does BFS find the shortest path in a weighted graph?", "No — BFS finds the fewest edges, ignoring weights; use Dijkstra's algorithm for the least total weight.", 8]
  ],
  quiz: [
    { q: "Which traversal visits all neighbours before going deeper?", opts: ["breadth-first", "depth-first", "in-order", "post-order"], ans: 0, why: "Breadth-first search visits all neighbours at one level before going deeper, using a queue." },
    { q: "Navigating a maze is the spec's example for", opts: ["depth-first", "breadth-first", "Dijkstra", "binary search"], ans: 0, why: "Follow, then backtrack." },
    { q: "A recursive function calling itself on the first unvisited neighbour is", opts: ["depth-first", "breadth-first", "a binary search", "a bubble sort"], ans: 0, why: "A-level 2022 Q04.7." },
    { q: "A graph has the edges 1–2, 1–3, 1–7, 2–6, 3–6, 3–7 and 4–5. Which node does a breadth-first search from node 1 never output?", opts: ["4", "6", "7", "3"], ans: 0, why: "4 and 5 join only each other, so no path from 1 reaches them." }
  ],
  sims: ["tl-queue", "tl-stack", "graph-traversal"]
};

/* =====================================================================
   4.3.2.1  Simple tree-traversal algorithms
   ===================================================================== */
function dotsFig() {
  var N = { C: [320, 32], I: [190, 92], B: [450, 92], E: [125, 152], H: [255, 152], Y: [385, 152], Q: [515, 152] };
  var it = [];
  [["C", "I"], ["C", "B"], ["I", "E"], ["I", "H"], ["B", "Y"], ["B", "Q"]].forEach(function (e) { var a = N[e[0]], b = N[e[1]]; it.push(link(a[0], a[1], b[0], b[1])); });
  Object.keys(N).forEach(function (k) {
    it = it.concat(node(N[k][0], N[k][1], k));
    it.push({ circle: [N[k][0] - 21, N[k][1], 3.5], fill: "good", alpha: 1, c: "good", w: 1 });
    it.push({ circle: [N[k][0], N[k][1] + 21, 3.5], fill: "accent2", alpha: 1, c: "accent2", w: 1 });
    it.push({ circle: [N[k][0] + 21, N[k][1], 3.5], fill: "danger", alpha: 1, c: "danger", w: 1 });
  });
  it.push(txt(20, 196, "● left = PRE-order: C I E H B Y Q", { size: 10.5, c: "good", pos: "e" }));
  it.push(txt(230, 196, "● below = IN-order: E I H C Y B Q", { size: 10.5, c: "accent2", pos: "e" }));
  it.push(txt(440, 196, "● right = POST-order: E H I Y Q B C", { size: 10.5, c: "danger", pos: "e" }));
  return { fig: { w: 640, h: 210, items: it, cap: "The dot method: trace a line anticlockwise round the tree starting left of the root; write each node down as the line passes its dot. Pre = left dot, in = bottom dot, post = right dot." } };
}
C["compsci:4.3.2.1"] = {
  notes: [
    { h: "Tree traversal — the whole topic on one page" },
    { callout: { t: "info", h: "What the specification asks (4.3.2.1)", body: ["Be able to **trace pre-order, post-order and in-order** traversals and describe their uses — pre-order: **copying a tree**.", "In-order: **outputting a binary search tree in ascending order**.", "Post-order: **infix → RPN**, producing a postfix expression from an expression tree, **emptying (deleting) a tree**."] } },
    { table: { head: ["Question shape", "Command word", "Marks", "Seen in"], rows: [
      ["Output of a traversal, given another", "State the output", "2", "A-level 2021 Q02.2"],
      ["Trace an iterative traversal with a stack", "Complete the table", "7", "A-level 2024 Q06.2, 2021 Q02.3 (4.2.3.1)"],
      ["Change an algorithm to reverse its output", "Describe the changes", "1", "A-level 2024 Q06.5"],
      ["Uses of each traversal", "Describe", "1–3", "specification"]
    ] } },
    { h: "How these notes are organised" },
    { ol: ["**The three orders**.", "**Recursive traversals in C#**.", "**Iterative traversal with a stack**.", "**In exam questions**.", "**Exam toolkit**."] },

    { page: "The three orders" },
    dotsFig(),
    { table: { head: ["Traversal", "Order at each node", "Use"], rows: [
      ["Pre-order", "NODE, then left subtree, then right subtree", "copying a tree (the root is created before its children); prefix expressions"],
      ["In-order", "left subtree, NODE, right subtree", "outputting a binary search tree in ascending order"],
      ["Post-order", "left subtree, right subtree, NODE", "infix → RPN from an expression tree; emptying/deleting a tree (children before their parent)"]
    ] } },
    { callout: { t: "mnemonic", h: "\"PRE: Parent first. IN: In between. POST: Parent last.\"", body: "The name says where the **node itself** comes relative to its two subtrees — always **left before right**." } },

    { page: "Recursive traversals in C#" },
    { code: { lang: "csharp", src: "string[] data = { \"C\", \"I\", \"E\", \"H\", \"B\", \"Y\", \"Q\" };\nint[] left  = { 1, 2, -1, -1, 5, -1, -1 };\nint[] right = { 4, 3, -1, -1, 6, -1, -1 };\n\nstring Pre(int n)  => n == -1 ? \"\" : data[n] + Pre(left[n]) + Pre(right[n]);\nstring In(int n)   => n == -1 ? \"\" : In(left[n]) + data[n] + In(right[n]);\nstring Post(int n) => n == -1 ? \"\" : Post(left[n]) + Post(right[n]) + data[n];\n\nConsole.WriteLine(Pre(0) + \" \" + In(0) + \" \" + Post(0));   // CIEHBYQ EIHCYBQ EHIYQBC", cap: "The only difference between the three is WHERE the node's own value is added. Checked by running." } },
    { worked: { tag: "variation", title: "Copy, sort, delete", fig: {"items":[{"tree":["50",["30",["20"],["40"]],["70",["60"],["80"]]],"at":[10,8],"r":19,"dx":56,"dy":58}],"cap":"The binary search tree."}, q: "A BST holds 50, 30, 70, 20, 40, 60, 80 (inserted in that order). Give the pre-order, in-order and post-order outputs and say what each is used for here.",
      steps: [
        { m: "Pre-order: 50, 30, 20, 40, 70, 60, 80 — inserting in this order into a new empty BST rebuilds exactly the same shape: a COPY.", mk: "1" },
        { m: "In-order: 20, 30, 40, 50, 60, 70, 80 — ascending: a BST's in-order is always sorted.", mk: "1" },
        { m: "Post-order: 20, 40, 30, 60, 80, 70, 50 — each node comes after its children, so deleting in this order never removes a parent before its children.", mk: "1" }
      ], result: "copy · sorted output · safe deletion" , "fig": {"w":460,"h":176,"items":[{"line":[[214.3192602343322,34.83823514064912],[135.6807397656678,79.16176485935088]],"c":"text2","w":1.6},{"line":[[245.6807397656678,34.83823514064912],[324.3192602343322,79.16176485935088]],"c":"text2","w":1.6},{"line":[[107.482414304711,100.93483855179863],[72.517585695289,137.06516144820137]],"c":"text2","w":1.6},{"line":[[132.517585695289,100.93483855179863],[167.482414304711,137.06516144820137]],"c":"text2","w":1.6},{"line":[[327.482414304711,100.93483855179863],[292.517585695289,137.06516144820137]],"c":"text2","w":1.6},{"line":[[352.517585695289,100.93483855179863],[387.482414304711,137.06516144820137]],"c":"text2","w":1.6},{"circle":[60,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[60,150],"t":"20","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[120,88,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[120,88],"t":"30","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[180,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[180,150],"t":"40","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[230,26,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[230,26],"t":"50","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[280,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[280,150],"t":"60","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[340,88,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[340,88],"t":"70","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[400,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[400,150],"t":"80","size":11.5,"c":"text","b":true,"pos":"c"}]}, "try": [{"fig":{"w":400,"h":176,"items":[{"line":[[185.17686318181575,36.21149425252693],[124.82313681818425,77.78850574747307]],"c":"text2","w":1.6},{"line":[[214.82313681818425,36.21149425252693],[275.17686318181575,77.78850574747307]],"c":"text2","w":1.6},{"line":[[98.70045587858392,102.01143471055593],[71.29954412141608,135.98856528944407]],"c":"text2","w":1.6},{"line":[[121.29954412141608,102.01143471055593],[148.70045587858394,135.98856528944407]],"c":"text2","w":1.6},{"line":[[278.7004558785839,102.01143471055593],[251.29954412141606,135.98856528944407]],"c":"text2","w":1.6},{"circle":[60,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[60,150],"t":"10","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[110,88,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[110,88],"t":"20","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[160,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[160,150],"t":"30","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[200,26,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[200,26],"t":"40","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[240,150,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[240,150],"t":"50","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[290,88,18],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[290,88],"t":"60","size":11.5,"c":"text","b":true,"pos":"c"}],"cap":"40, 20, 60, 10, 30, 50 inserted in that order."}},{"grid":{"cols":["Traversal","1st","2nd","3rd","4th","5th","6th"],"rows":[["Pre-order","40","20","10","30","60","50"],["In-order","10","20","30","40","50","60"],["Post-order","10","30","20","50","60","40"]],"given":[[0,0],[1,0],[2,0]],"cap":"The three traversals of this tree."}}]} },
    { diagram: "tl-tree" },

    { page: "Iterative traversal with a stack" },
    { callout: { t: "info", h: "Key idea", body: "Recursion uses the call stack; AQA's 2021 and 2024 algorithms use an explicit array as a stack instead (Pos is the top pointer)." } },
    { code: { lang: "csharp", src: "// A-level 2024 Figure 5: in-order traversal with an explicit stack Temp\nstring[] d = { \"U\", \"K\", \"Y\", \"H\", \"M\" };\nint[] dir1 = { 1, 2, -1, -1, -1 }, dir2 = { 4, 3, -1, -1, -1 };\nvar temp = new int[5]; int pos = -1, current = 0; bool done = false; var output = \"\";\nwhile (!done)\n{\n    while (current != -1) { pos++; temp[pos] = current; current = dir1[current]; }   // go left, pushing\n    if (pos == -1) done = true;\n    else\n    {\n        output += d[temp[pos]];        // visit the node on top\n        current = dir2[temp[pos]];      // then its right subtree\n        pos--;                          // pop\n    }\n}\n// output = YKHUM; swapping dir1 and dir2 gives MUHKY", cap: "Checked by running, including the reversed version for 2024 Q06.5." } },

    { page: "In exam questions" },
    { worked: { tag: "exam", title: "In-order from post-order", src: "A-level June 2021 · P1 Q02.2 · 2 marks",
      q: "A binary tree is stored in three arrays:\n\n| Index | 0 | 1 | 2 | 3 | 4 | 5 | 6 |\n|---|---|---|---|---|---|---|---|\n| `Data` | C | I | E | H | B | Y | Q |\n| `Dir1` (left) | 1 | 2 | −1 | −1 | 5 | −1 | −1 |\n| `Dir2` (right) | 4 | 3 | −1 | −1 | 6 | −1 | −1 |\n\nThe output of a post-order traversal would be `E, H, I, Y, Q, B, C`. State the output that would be produced by an in-order traversal algorithm.",
      steps: [
        { m: "E, I, H, C, Y, B, Q;", mk: "2", n: "If not fully correct, max 1 for any of: E followed by I then H; Y followed by B then Q; C as the 4th output." }
      ], result: "E I H C Y B Q" , "fig": {"w":460,"h":176,"items":[{"line":[[213.44810802512845,35.32924820401851],[136.55189197487155,78.67075179598149]],"c":"text2","w":1.6},{"line":[[246.55189197487155,35.32924820401851],[323.4481080251284,78.67075179598149]],"c":"text2","w":1.6},{"line":[[106.78699287719495,101.65344069356523],[73.21300712280505,136.34655930643478]],"c":"text2","w":1.6},{"line":[[133.21300712280507,101.65344069356523],[166.78699287719493,136.34655930643478]],"c":"text2","w":1.6},{"line":[[326.78699287719496,101.65344069356523],[293.21300712280504,136.34655930643478]],"c":"text2","w":1.6},{"line":[[353.21300712280504,101.65344069356523],[386.78699287719496,136.34655930643478]],"c":"text2","w":1.6},{"circle":[230,26,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[230,26],"t":"0 C","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[120,88,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[120,88],"t":"1 I","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[340,88,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[340,88],"t":"4 B","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[60,150,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[60,150],"t":"2 E","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[180,150,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[180,150],"t":"3 H","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[280,150,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[280,150],"t":"5 Y","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[400,150,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[400,150],"t":"6 Q","size":10.5,"c":"text","b":true,"pos":"c"}],"cap":"The tree the arrays store (index and Data)."}} },
    { worked: { tag: "exam", title: "Trace the in-order algorithm", src: "A-level June 2024 · P1 Q06.2 · 7 marks",
      q: "A binary tree is stored in three arrays:\n\n| Index | 0 | 1 | 2 | 3 | 4 |\n|---|---|---|---|---|---|\n| `Data` | U | K | Y | H | M |\n| `Dir1` | 1 | 2 | −1 | −1 | −1 |\n| `Dir2` | 4 | 3 | −1 | −1 | −1 |\n\n```pseudo\nDone ← False\nPos ← −1\nCurrent ← 0\nWHILE Done = False\n  WHILE Current ≠ −1\n    Pos ← Pos + 1\n    Temp[Pos] ← Current\n    Current ← Dir1[Current]\n  ENDWHILE\n  IF Pos = −1 THEN\n    Done ← True\n  ELSE\n    OUTPUT Data[Temp[Pos]]\n    Current ← Dir2[Temp[Pos]]\n    Pos ← Pos − 1\n  ENDIF\nENDWHILE\n```\n\nComplete a trace table with columns `Done`, `Pos`, `Temp[0]`–`Temp[2]`, `Current` and `OUTPUT`.",
      steps: [
        { m: "Done False, Pos −1, Current 0;", mk: "1" },
        { m: "Pos 0, Temp[0] = 0, Current 1;", mk: "1" },
        { m: "Pos 1, Temp[1] = 1, Current 2;", mk: "1" },
        { m: "First output Y (Pos 2 → Temp[2] = 2, Current −1);", mk: "1" },
        { m: "Temp[2] = 2 only; Temp[1] = 1 then 3; Temp[0] = 0 then 4 — no other values;", mk: "1" },
        { m: "Done column correct: False until the end, then True;", mk: "1" },
        { m: "Outputs K, H, U, M follow, with nothing else;", mk: "1", n: "Max 6 if any errors. Output Y K H U M — an IN-ORDER traversal. Checked by running." }
      ], result: "Y K H U M" , "fig": {"w":360,"h":176,"items":[{"line":[[164.98211400867038,37.638861643280464],[115.01788599132963,76.36113835671954]],"c":"text2","w":1.6},{"line":[[195.01788599132962,37.638861643280464],[244.98211400867038,76.36113835671954]],"c":"text2","w":1.6},{"line":[[88.07270342739415,102.78984775003126],[61.927296572605854,135.21015224996873]],"c":"text2","w":1.6},{"line":[[111.92729657260585,102.78984775003126],[138.07270342739415,135.21015224996873]],"c":"text2","w":1.6},{"circle":[180,26,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[180,26],"t":"0 U","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[100,88,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[100,88],"t":"1 K","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[260,88,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[260,88],"t":"4 M","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[50,150,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[50,150],"t":"2 Y","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[150,150,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[150,150],"t":"3 H","size":10.5,"c":"text","b":true,"pos":"c"}],"cap":"Data = [U, K, Y, H, M] with Dir1 left and Dir2 right."}, "try": [{"notesOnly":true,"fig":{"cap":"Data = [P, D, S, R], Dir1 = [1, −1, 3, −1], Dir2 = [2, −1, −1, −1].","w":300,"h":160,"items":[{"line":[[135.57412455505937,36.3650360956634],[94.42587544494063,71.6349639043366]],"c":"text2","w":1.6},{"line":[[164.42587544494063,36.3650360956634],[205.57412455505937,71.6349639043366]],"c":"text2","w":1.6},{"line":[[207.3457003831318,98.17281557089238],[182.6542996168682,125.82718442910762]],"c":"text2","w":1.6},{"circle":[150,24,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[150,24],"t":"0 P","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[80,84,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[80,84],"t":"1 D","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[220,84,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[220,84],"t":"2 S","size":10.5,"c":"text","b":true,"pos":"c"},{"circle":[170,140,19],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[170,140],"t":"3 R","size":10.5,"c":"text","b":true,"pos":"c"}]}},{"notesOnly":true,"trace":{"code":"Done ← False\nPos ← −1\nCurrent ← 0\nWHILE Done = False\n  WHILE Current ≠ −1\n    Pos ← Pos + 1\n    Temp[Pos] ← Current\n    Current ← Dir1[Current]\n  ENDWHILE\n  IF Pos = −1 THEN\n    Done ← True\n  ELSE\n    OUTPUT Data[Temp[Pos]]\n    Current ← Dir2[Temp[Pos]]\n    Pos ← Pos − 1\n  ENDIF\nENDWHILE","lang":"pseudo","cols":["Done","Pos","Temp[0]","Temp[1]","Current","OUTPUT"],"rows":[["False","-1","","","0",""],["False","0","0","","1",""],["False","1","0","1","-1",""],["False","0","0","1","-1","D"],["False","-1","0","1","2","P"],["False","0","2","1","3",""],["False","1","2","3","-1",""],["False","0","2","3","-1","R"],["False","-1","2","3","-1","S"],["True","-1","2","3","-1",""]],"given":[[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]],"cap":"The smaller tree above. One row for each pass of the inner loop and one for each pass of the IF, every cell filled with the values after it (Temp keeps old values until they are overwritten)."}}]} },
    { table: { head: ["Done", "Pos", "Temp[0]", "Temp[1]", "Temp[2]", "Current", "OUTPUT"], rows: [
      ["False", "−1", "", "", "", "0", ""], ["", "0", "0", "", "", "1", ""], ["", "1", "", "1", "", "2", ""], ["", "2", "", "", "2", "−1", ""],
      ["", "1", "", "", "", "−1", "Y"], ["", "0", "", "", "", "3", "K"], ["", "1", "", "3", "", "−1", ""], ["", "0", "", "", "", "−1", "H"],
      ["", "−1", "", "", "", "4", "U"], ["", "0", "4", "", "", "−1", ""], ["", "−1", "", "", "", "−1", "M"], ["True", "", "", "", "", "", ""]
    ] } },
    { worked: { tag: "exam", title: "Reverse the output", src: "A-level June 2024 · P1 Q06.5 · 1 mark",
      q: "A binary tree is stored in three arrays:\n\n| Index | 0 | 1 | 2 | 3 | 4 |\n|---|---|---|---|---|---|\n| `Data` | U | K | Y | H | M |\n| `Dir1` | 1 | 2 | −1 | −1 | −1 |\n| `Dir2` | 4 | 3 | −1 | −1 | −1 |\n\n```pseudo\nDone ← False\nPos ← −1\nCurrent ← 0\nWHILE Done = False\n  WHILE Current ≠ −1\n    Pos ← Pos + 1\n    Temp[Pos] ← Current\n    Current ← Dir1[Current]\n  ENDWHILE\n  IF Pos = −1 THEN\n    Done ← True\n  ELSE\n    OUTPUT Data[Temp[Pos]]\n    Current ← Dir2[Temp[Pos]]\n    Pos ← Pos − 1\n  ENDIF\nENDWHILE\n```\n\nDescribe the changes that need to be made to the algorithm above so that the order that the data values are output in is reversed. You should only describe changes to existing lines; you must not add lines.",
      steps: [{ m: "Change `Current ← Dir1[Current]` to `Current ← Dir2[Current]` AND change `Current ← Dir2[Temp[Pos]]` to `Current ← Dir1[Temp[Pos]]` // swap `Dir1` and `Dir2`;", mk: "1", n: "Right subtree, node, left subtree = descending: M U H K Y. Both lines must change for the mark." }],
      result: "Swap Dir1 and Dir2" } },

    { page: "Exam toolkit" },
    { steps: [
      "**Pre** = node, left, right · **In** = left, node, right · **Post** = left, right, node.",
      "Use the **dot method** on any drawn tree — fast and reliable.",
      "**Uses**: pre → copy; in → BST in order; post → RPN / delete a tree.",
      "In a trace with an explicit stack, the top pointer (Pos) goes up on every push and down on every pop; a value left above it is dead."
    ] },
    { callout: { t: "miscon", h: "Misconceptions", body: [
      "\"In-order always gives sorted output.\" — only for a binary SEARCH tree.",
      "\"Post-order is pre-order reversed.\" — for 2021's tree pre-order is CIEHBYQ; reversed, that is QYBHEIC, but post-order is EHIYQBC.",
      "Visiting right before left — every AQA traversal goes LEFT first."
    ] } },
    { callout: { t: "tip", h: "Synoptic links", body: "4.2.5.1 trees and BSTs; 4.2.3.1 the explicit stack (2021 Q02.3); 4.1.1.16 recursion; 4.3.3.1 post-order gives RPN; 4.3.1.1 tree traversals are depth-first searches." } }
  ],
  flashcards: [
    ["Use of post-order?", "Infix → RPN from an expression tree; emptying/deleting a tree.", 5],
    ["Dot method: in-order dot is…?", "Underneath each node.", 7],
  ],
  quiz: [
    { q: "In-order traversal of a BST outputs", opts: ["the values in ascending order", "the root first, then each subtree", "the leaves first, then their parents", "the values level by level from the root"], ans: 0, why: "Left, node, right." },
    { q: "Which traversal is used to empty a tree?", opts: ["post-order", "pre-order", "in-order", "breadth-first"], ans: 0, why: "Children before parents." },
    { q: "For the tree C(I(E, H), B(Y, Q)), pre-order is", opts: ["C I E H B Y Q", "E I H C Y B Q", "E H I Y Q B C", "C B Q Y I H E"], ans: 0, why: "Pre-order visits the node, then the left subtree, then the right: C I E H B Y Q." },
    { q: "An in-order traversal of a binary tree outputs Y K H U M. Visiting each right subtree before the left one instead gives", opts: ["M U H K Y", "U K Y H M", "Y H K M U", "K Y U H M"], ans: 0, why: "Right, node, left is in-order exactly reversed." }
  ],
  sims: ["tl-tree"]
};

/* =====================================================================
   4.3.3.1  Reverse Polish – infix transformations
   ===================================================================== */
function exprTreeFig() {
  var N = { "−": [320, 30], "+": [220, 85], "1": [420, 85], "3": [160, 145], "×": [280, 145], "4": [240, 200], "2": [320, 200] };
  var it = [];
  [["−", "+"], ["−", "1"], ["+", "3"], ["+", "×"], ["×", "4"], ["×", "2"]].forEach(function (e) { var a = N[e[0]], b = N[e[1]]; it.push(link(a[0], a[1], b[0], b[1])); });
  Object.keys(N).forEach(function (k) { it = it.concat(node(N[k][0], N[k][1], k, /[0-9]/.test(k) ? "accent" : "accent2")); });
  it.push(txt(470, 150, "post-order: 3 4 2 × + 1 −", { b: true, size: 11, c: "accent2", pos: "e" }));
  it.push(txt(470, 170, "= the RPN", { size: 10.5, c: "text2", pos: "e" }));
  it.push(txt(470, 190, "in-order + brackets = infix", { size: 10.5, c: "text2", pos: "e" }));
  return { fig: { w: 640, h: 225, items: it, cap: "The expression tree of 3 + 4 × 2 − 1. Operators are internal nodes, operands are leaves; × is deeper than + because it is done first. A post-order traversal reads off the RPN." } };
}
C["compsci:4.3.3.1"] = {
  notes: [
    { h: "Reverse Polish notation — the whole topic on one page" },
    { callout: { t: "info", h: "What the specification asks (4.3.3.1)", body: ["Convert simple expressions from **infix to Reverse Polish notation (RPN)** and **vice versa**.", "Be aware of **why and where** RPN is used — it **eliminates brackets**, puts expressions in a form suitable for **evaluation using a stack**, and is used in **stack-based interpreters** such as PostScript and bytecode."] } },
    { table: { head: ["Question shape", "Command word", "Marks", "Seen in"], rows: [
      ["Write an infix expression in RPN", "How would … be represented", "1–2", "A-level 2018 Q02.1–2, 2024 Q05.2"],
      ["Name the notation", "What is the name", "1", "A-level 2024 Q05.1"],
      ["Why RPN is used / its advantages", "Explain / state two", "2", "A-level 2018 Q02.3, 2021 Q05.1"],
      ["How a stack evaluates RPN", "Explain / describe", "3–4", "A-level 2018 Q02.4, 2021 Q05.2 (4.2.3.1)"]
    ] } },
    { h: "How these notes are organised" },
    { ol: ["**Infix, prefix, postfix**.", "**Infix → RPN by hand**.", "**RPN → infix and evaluation**.", "**The algorithm in C#**.", "**In exam questions**.", "**Exam toolkit**."] },

    { page: "Infix, prefix, postfix" },
    { table: { head: ["Notation", "Operator goes", "Example", "Brackets needed?"], rows: [
      ["Infix", "BETWEEN its operands", "(3 + 4) × 5", "yes — and precedence rules (BIDMAS)"],
      ["Prefix (Polish)", "BEFORE its operands", "× + 3 4 5", "no"],
      ["Postfix (Reverse Polish)", "AFTER its operands", "3 4 + 5 ×", "no"]
    ] } },
    exprTreeFig(),

    { page: "Infix → RPN by hand" },
    { steps: [
      "Fully bracket the infix expression using the precedence rules: 3 + 4 × 2 − 1 → ((3 + (4 × 2)) − 1).",
      "Working from the innermost brackets, move each operator to just AFTER its two operands: (4 × 2) → 4 2 ×.",
      "Continue outwards: (3 + 4 2 ×) → 3 4 2 × +; then (… − 1) → 3 4 2 × + 1 −.",
      "Check: operands stay in their ORIGINAL left-to-right order — only the operators move."
    ] },
    { table: { head: ["Infix", "RPN"], rows: [
      ["5 − 3", "5 3 −"],
      ["3 + 4 × 2 − 1", "3 4 2 × + 1 −"],
      ["(3 + 4) × 5", "3 4 + 5 ×"],
      ["5 + 2 × 3 + 4", "5 2 3 × + 4 +"],
      ["(6 − 2) × (1 + 3)", "6 2 − 1 3 + ×"],
      ["2 ^ 3 ^ 2 (right-associative)", "2 3 2 ^ ^"]
    ] } },
    { callout: { t: "mnemonic", h: "\"Numbers stay, operators wait\"", body: "Operands keep their order; each operator is written straight after the two things it combines. In RPN the operators appear in the **order they are performed**." } },

    { page: "RPN → infix and evaluation" },
    { steps: [
      "Read left to right. Push each operand.",
      "At an operator, pop the top TWO items — the first popped is the RIGHT operand — and push \"(left op right)\".",
      "At the end the one item left is the infix expression (drop unnecessary brackets)."
    ] },
    { worked: { tag: "variation", title: "Convert and evaluate 6 2 − 1 3 + ×", q: "Convert the RPN expression 6 2 − 1 3 + × to infix and evaluate it.",
      steps: [
        { m: "Push 6, 2; at − pop 2 then 6 → (6 − 2). Push 1, 3; at + → (1 + 3).", mk: "1" },
        { m: "At × pop (1 + 3) then (6 − 2) → (6 − 2) × (1 + 3).", mk: "1" },
        { m: "Evaluate with numbers instead: 6 − 2 = 4; 1 + 3 = 4; 4 × 4 = 16.", mk: "1" }
      ], result: "(6 − 2) × (1 + 3) = 16" , "try": [{"lab":"rpn-eval"}]} },
    { worked: { tag: "variation", title: "Order matters for − and ÷", q: "Evaluate 8 2 ÷ 3 − and 3 8 2 ÷ −.",
      steps: [
        { m: "8 2 ÷ → pop 2 (right), 8 (left) → 8 ÷ 2 = 4; then 4 3 − = 1.", mk: "1" },
        { m: "3 8 2 ÷ − → 8 ÷ 2 = 4, stack 3 4; − → 3 − 4 = −1.", mk: "1" }
      ], result: "1 and −1" , "try": [{"grid":{"cols":["Token","Stack[0]","Stack[1]","Stack[2]"],"rows":[["3","3","",""],["8","3","8",""],["2","3","8","2"],["÷","3","4",""],["−","-1","",""]],"given":[[0,0],[1,0],[2,0],[3,0],[4,0]],"cap":"The stack after each token of 3 8 2 ÷ − (Stack[0] is the bottom)."}}]} },
    { diagram: "rpn-eval" },

    { page: "The algorithm in C#" },
    { callout: { t: "info", h: "Key idea", body: "The **shunting-yard** algorithm converts infix to RPN with an operator stack — output operands at once; hold operators on the stack until one of lower precedence (or a closing bracket) arrives." } },
    { code: { lang: "csharp", src: "string ToRpn(string infix)                    // tokens separated by spaces\n{\n    var prec = new Dictionary<string, int> { [\"+\"] = 1, [\"-\"] = 1, [\"*\"] = 2, [\"/\"] = 2, [\"^\"] = 3 };\n    var output = new List<string>();\n    var ops = new Stack<string>();\n    foreach (string t in infix.Split(' '))\n    {\n        if (double.TryParse(t, out _)) output.Add(t);                    // operand → output\n        else if (t == \"(\") ops.Push(t);\n        else if (t == \")\")\n        {\n            while (ops.Peek() != \"(\") output.Add(ops.Pop());             // unwind to the (\n            ops.Pop();\n        }\n        else\n        {\n            while (ops.Count > 0 && ops.Peek() != \"(\" &&\n                   (prec[ops.Peek()] > prec[t] || (prec[ops.Peek()] == prec[t] && t != \"^\")))\n                output.Add(ops.Pop());                                   // higher/equal precedence first\n            ops.Push(t);\n        }\n    }\n    while (ops.Count > 0) output.Add(ops.Pop());\n    return string.Join(\" \", output);\n}\n// \"3 + 4 * 2 - 1\" → \"3 4 2 * + 1 -\" · \"( 6 - 2 ) * ( 1 + 3 )\" → \"6 2 - 1 3 + *\"", cap: "Checked by running on every expression in the table. Evaluation is the stack algorithm in 4.2.3.1." } },

    { page: "In exam questions" },
    { worked: { tag: "exam", title: "5 − 3 in RPN", src: "A-level June 2018 · P1 Q02.1 · 1 mark",
      q: "How would the infix expression 5 − 3 be represented in Reverse Polish notation?",
      steps: [{ m: "5 3 −;", mk: "1" }], result: "5 3 −" } },
    { worked: { tag: "exam", title: "3 + 4 × 2 − 1 in RPN", src: "A-level June 2018 · P1 Q02.2 · 2 marks",
      q: "How would the infix expression 3 + 4 * 2 − 1 be represented in Reverse Polish notation?",
      steps: [
        { m: "Correct order for the values, with + and − either side of the 1;", mk: "1" },
        { m: "* directly after 4 2: 3 4 2 * + 1 −;", mk: "1", n: "Max 1 if any errors." , "fig": {"w":340,"h":228,"items":[{"line":[[157.85189436215526,34.4126619752955],[112.14810563784475,73.58733802470451]],"c":"text2","w":1.6},{"line":[[182.14810563784474,34.4126619752955],[227.85189436215526,73.58733802470451]],"c":"text2","w":1.6},{"line":[[89.9559607809635,96.45460863160527],[60.044039219036506,133.54539136839472]],"c":"text2","w":1.6},{"line":[[110.0440392190365,96.45460863160527],[139.9559607809635,133.54539136839472]],"c":"text2","w":1.6},{"line":[[141.12479686039634,159.3128047094055],[118.87520313960367,192.6871952905945]],"c":"text2","w":1.6},{"line":[[158.87520313960366,159.3128047094055],[181.12479686039634,192.6871952905945]],"c":"text2","w":1.6},{"circle":[170,24,16],"fill":"accent2","alpha":0.18,"c":"accent2","w":1.6},{"text":[170,24],"t":"−","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[100,84,16],"fill":"accent2","alpha":0.18,"c":"accent2","w":1.6},{"text":[100,84],"t":"+","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[240,84,16],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[240,84],"t":"1","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[50,146,16],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[50,146],"t":"3","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[150,146,16],"fill":"accent2","alpha":0.18,"c":"accent2","w":1.6},{"text":[150,146],"t":"×","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[110,206,16],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[110,206],"t":"4","size":11.5,"c":"text","b":true,"pos":"c"},{"circle":[190,206,16],"fill":"accent","alpha":0.18,"c":"accent","w":1.6},{"text":[190,206],"t":"2","size":11.5,"c":"text","b":true,"pos":"c"}],"cap":"The expression tree of (3 + 4 × 2) − 1: a post-order traversal reads 3 4 2 × + 1 −."}}
      ], result: "3 4 2 * + 1 −" } },
    { worked: { tag: "exam", title: "Why RPN is used", src: "A-level June 2018 · P1 Q02.3 · 2 marks",
      q: "Explain why Reverse Polish notation is sometimes used instead of infix notation.",
      steps: [
        { m: "Simpler for a machine/computer to evaluate // simpler to code the algorithm;", mk: "1", n: "A. easier; R. easier to UNDERSTAND." },
        { m: "Does not need brackets (to show the order of evaluation) // operators appear in the order required for computation // no need for operator precedence // no need to backtrack when evaluating;", mk: "1", n: "Max 2." }
      ], result: "Easier for a machine; no brackets or precedence" } },
    { worked: { tag: "exam", title: "Two advantages of RPN", src: "A-level June 2021 · P1 Q05.1 · 2 marks",
      q: "State two advantages of using Reverse Polish Notation (RPN) instead of infix notation to represent an expression.",
      steps: [
        { m: "Simpler for a machine to evaluate // simpler to code the algorithm;", mk: "1" },
        { m: "No need for brackets // operators appear in the order required for computation // no need for order of precedence // no need to backtrack;", mk: "1", n: "A. RPN expressions cannot be ambiguous (BOD)." }
      ], result: "Machine-friendly; bracket-free" } },
    { worked: { tag: "exam", title: "Name the format", src: "A-level June 2024 · P1 Q05.1 · 1 mark",
      q: "(3 + 4) * 5 is an example of an infix expression. The same expression has been represented as 3 4 + 5 *. What is the name of the expression format used?",
      steps: [{ m: "Reverse Polish (notation) // RPN;", mk: "1", n: "A. postfix." }], result: "Reverse Polish notation" } },
    { worked: { tag: "exam", title: "5 + 2 × 3 + 4 in RPN", src: "A-level June 2024 · P1 Q05.2 · 2 marks",
      q: "Represent the infix expression 5 + 2 * 3 + 4 in the same expression format (Reverse Polish notation).",
      steps: [
        { m: "2 3 * in the expression;", mk: "1" },
        { m: "Correct order of operands, with + symbols either side of the 4: 5 2 3 * + 4 +;", mk: "1", n: "Max 1 if any errors. 5 2 3 * 4 + + has the same value but does not match the scheme: the + signs must sit either side of the 4." }
      ], result: "5 2 3 * + 4 +" , "try": [{"notesOnly":true,"grid":{"cols":["Token","Stack[0]","Stack[1]","Stack[2]"],"rows":[["5","5","",""],["2","5","2",""],["3","5","2","3"],["*","5","6",""],["+","11","",""],["4","11","4",""],["+","15","",""]],"given":[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0]],"cap":"Check the answer by evaluating 5 2 3 * + 4 + with a stack: it must give 5 + 6 + 4 = 15."}}]} },

    { page: "Exam toolkit" },
    { steps: [
      "**Infix → RPN**: bracket fully, then move each operator after its pair of operands, innermost first.",
      "**RPN → infix**: push operands; at an operator pop right then left and push \"(left op right)\".",
      "**Evaluate**: one stack; push operands; operator → pop two, apply (first pop = right operand), push.",
      "**Why**: easier for machines to evaluate with a stack; no brackets; no precedence; operators in execution order. Used in stack-based interpreters (PostScript, bytecode)."
    ] },
    { callout: { t: "miscon", h: "Misconceptions", body: [
      "\"RPN is easier for people to read.\" — R. in the mark scheme: it is easier for a MACHINE.",
      "\"RPN reverses the numbers.\" — operands keep their original order; only operators move.",
      "Popping in the wrong order: in 8 2 −, the answer is 8 − 2 = 6, not −6."
    ] } },
    { callout: { t: "tip", h: "Synoptic links", body: "4.2.3.1 stacks evaluate RPN; 4.3.2.1 post-order traversal of an expression tree; 4.6.3 interpreters and bytecode; 4.4.2.3 BNF describes infix expression syntax; 4.12 prefix function application in functional languages." } }
  ],
  flashcards: [
    ["What is 5 − 3 in Reverse Polish notation?", "5 3 −."],
    ["What is 3 + 4 × 2 − 1 in Reverse Polish notation?", "3 4 2 × + 1 −."],
    ["What is (3 + 4) × 5 in Reverse Polish notation?", "3 4 + 5 ×."],
    ["What is 5 + 2 × 3 + 4 in Reverse Polish notation?", "5 2 3 × + 4 +."],
    ["Where is RPN used?", "Stack-based interpreters: PostScript, bytecode (and RPN calculators).", 6],
    ["Which traversal of an expression tree gives RPN?", "Post-order.", 7],
    ["What is the RPN expression 6 2 − 1 3 + × in infix?", "(6 − 2) × (1 + 3).", 8],
    ["In RPN evaluation, the first value popped is…?", "The right-hand operand.", 9]
  ],
  quiz: [
    { q: "The RPN of (3 + 4) × 5 is", opts: ["3 4 + 5 ×", "3 4 5 + ×", "× + 3 4 5", "3 + 4 5 ×"], ans: 0, why: "Brackets come first: 3 4 + is (3 + 4), then 5 ×." },
    { q: "Evaluate 5 2 3 × + 4 +", opts: ["15", "25", "21", "14"], ans: 0, why: "2×3 = 6, 5+6 = 11, 11+4 = 15." },
    { q: "Which is NOT an accepted reason for using RPN?", opts: ["easier for people to understand", "no brackets needed", "simpler for a machine to evaluate", "operators in the order of computation"], ans: 0, why: "R. easier to understand." },
    { q: "Infix of 8 2 − 3 ×", opts: ["(8 − 2) × 3", "8 − 2 × 3", "8 − (2 × 3)", "(2 − 8) × 3"], ans: 0, why: "Reading it as RPN: 8 2 − gives 8 − 2, then 3 × multiplies that result, so (8 − 2) × 3." }
  ],
  sims: ["rpn-eval"]
};

Object.keys(C).forEach(function (k) {
  if (before.indexOf(k) >= 0 || !window.KOS || !KOS.content || (KOS.lazy && KOS.lazy.isStub && KOS.lazy.isStub(C[k]))) return;
  C[k].exam = (C[k].exam || []).concat(KOS.content.examFromWorked(C[k].notes, "AQA"));
});
})(window.KOS_CONTENT);

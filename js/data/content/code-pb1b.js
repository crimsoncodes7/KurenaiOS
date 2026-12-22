/* Kurenai OS — data/content/code-pb1b.js
   Code · the Python path, the machine-learning track, part PB1 "Machine
   learning from scratch", lessons PB1.6–PB1.10 (docs/python-plan.md).

   Everything runs in the app on Python and NumPy alone. Every data set is
   made up for its lesson. Seeds are fixed and floats are printed rounded:
   the app is 32-bit WebAssembly with its own maths library.              */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function text(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     PB1.6 k-nearest neighbours
     ================================================================ */
  K.add({ concepts: {
    "ml-knn": { name: "Nearest neighbours", lesson: "PB1.6", about: "sort by distance, then vote" },
    "ml-k": { name: "Choosing k", lesson: "PB1.6", about: "too small copies noise, too large blurs" }
  } });

  K.lesson("PB1.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Logistic regression draws one straight boundary. Many real groups are not split by a straight line.",
        "**k-nearest neighbours** draws none. To label something new, it looks up the most similar things it has seen, and lets them vote.",
        "It is the easiest model to explain: *these five were most like yours, and four were ripe*."
      ] },
      page("Core idea"),
      run("vote", "the three nearest decide", P`
import numpy as np

# made-up fruit: weight in grams, sweetness 0-10
X = np.array([[150.0, 7], [160.0, 8], [170.0, 6],
              [110.0, 3], [120.0, 2], [115.0, 4]])
y = np.array([1, 1, 1, 0, 0, 0])       # 1 is ripe
new = np.array([142.0, 5])

d = np.sqrt(((X - new) ** 2).sum(axis=1))
nearest = d.argsort()[:3]
print("distances:", np.round(d, 1))
print("nearest rows:", nearest)
print("their labels:", y[nearest])
print("answer:", np.bincount(y[nearest]).argmax())`),
      text("the whole method", P`
new point  ->  distance to every training row
           ->  the k smallest
           ->  the most common label among them`),
      page("Rules"),
      { ul: [
        "**k** is how many neighbours vote. You choose it; it is not learnt.",
        "There is **no training**. \"Fitting\" is keeping the data.",
        "All the work happens at prediction: one distance to every stored row, every time.",
        "Distance adds up all the features, so they must be on the same scale. **Standardise first.**",
        "Do not count a point as its own neighbour: score on rows that were held back."
      ] },
      run("function", "a predict for many points", P`
import numpy as np


def predict(X_train, y_train, X_new, k):
    gaps = X_new[:, None, :] - X_train[None, :, :]
    d = (gaps ** 2).sum(axis=2)                       # (new, train)
    nearest = d.argsort(axis=1, kind="stable")[:, :k]
    return np.array([np.bincount(row).argmax() for row in y_train[nearest]])


X = np.array([[0.0, 0], [0, 1], [1, 0], [5, 5], [5, 6], [6, 5]])
y = np.array([0, 0, 0, 1, 1, 1])
new = np.array([[1.0, 1], [4, 4], [9, 9]])
print(predict(X, y, new, k=3))`),
      { ul: [
        "The square root is left out. It does not change which distance is smallest.",
        "`argsort` gives row numbers in order of distance; `y_train[nearest]` turns them into labels."
      ] },
      page("Variations"),
      { h: "A boundary that no line could draw" },
      run("circle", "inside a circle, or outside", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, (400, 2))
y = ((X ** 2).sum(axis=1) < 0.5).astype(int)
train, test = slice(0, 300), slice(300, 400)


def predict(points, k):
    d = ((points[:, None] - X[None, train]) ** 2).sum(axis=2)
    votes = y[train][d.argsort(axis=1, kind="stable")[:, :k]]
    return (votes.mean(axis=1) > 0.5).astype(int)


common = np.bincount(y[train]).argmax()
print("baseline:", (y[test] == common).mean())
print("5 neighbours:", (predict(X[test], 5) == y[test]).mean())
for row in np.linspace(1, -1, 9):
    line = np.column_stack([np.linspace(-1, 1, 25), np.full(25, row)])
    print("".join(".#"[c] for c in predict(line, 5)))`),
      { ul: [ "The picture is the model's answer over the square. Nobody told it about circles." ] },
      { h: "k small, k large" },
      run("choose-k", "one label in five is wrong on purpose", P`
import numpy as np

rng = np.random.default_rng(3)
X = rng.uniform(-1, 1, (600, 2))
y = (X[:, 0] + X[:, 1] > 0.4).astype(int)
flip = rng.random(600) < 0.2
y[flip] = 1 - y[flip]
X_train, y_train, X_test, y_test = X[:300], y[:300], X[300:], y[300:]


def score(points, labels, k):
    d = ((points[:, None] - X_train[None]) ** 2).sum(axis=2)
    votes = y_train[d.argsort(axis=1, kind="stable")[:, :k]]
    return ((votes.mean(axis=1) > 0.5) == labels).mean()


for k in [1, 5, 25, 101, 299]:
    print(f"k = {k:3}: train {score(X_train, y_train, k):.2f}, test {score(X_test, y_test, k):.2f}")`),
      { ul: [
        "k = 1 is perfect in training, because each point's nearest neighbour is itself. On the test rows it copies every wrong label: **overfitting**.",
        "k = 299 is nearly everyone, so it says the most common class almost everywhere: **underfitting**.",
        "In between, wrong neighbours are outvoted. The best possible here is about 0.8, since a fifth of the labels are wrong."
      ] },
      { h: "Ties" },
      run("ties", "an even k can split its vote", P`
import numpy as np

labels = np.array([1, 0, 0, 1])     # nearest first
print("counts:", np.bincount(labels))
print("argmax takes the smaller label:", np.bincount(labels).argmax())
print("with k = 3:", np.bincount(labels[:3]).argmax())`),
      { ul: [ "With two classes, use an **odd** k. With more, a tie can still happen: drop the furthest and vote again." ] },
      { h: "Predicting a quantity" },
      run("regression", "take the neighbours' mean", P`
import numpy as np

size = np.array([30.0, 50, 65, 80, 120])
price = np.array([130.0, 210, 280, 260, 400])
nearest = np.abs(size - 60).argsort()[:3]
print(size[nearest], price[nearest].mean())`),
      page("Under the hood"),
      { ul: [
        "One prediction looks at n rows and d features: O(nd) work, and sorting on top.",
        "A linear model needs d multiplications, however much data it was trained on.",
        "`np.argpartition` finds the k smallest without a full sort."
      ] },
      { h: "Too many features" },
      run("dimensions", "with many features, everything is far away", P`
import numpy as np

rng = np.random.default_rng(0)
for d in [2, 10, 100, 1000]:
    X = rng.uniform(size=(500, d))
    dist = np.sqrt(((X[1:] - X[0]) ** 2).sum(axis=1))
    print(f"{d:4} features: nearest is {dist.min() / dist.max():.2f} of the furthest")`),
      { ul: [ "With 1,000 random features the nearest row is hardly nearer than the furthest. *Nearest* stops meaning anything. This is the **curse of dimensionality**." ] },
      page("Pitfalls"),
      { h: "The colon after def — SyntaxError" },
      run("pit-colon", "expected ':'", P`
def nearest(d, k)
    return d.argsort()[:k]


print(nearest)`),
      { h: "Features on different scales" },
      run("pit-scale", "grams drown out sweetness", P`
import numpy as np

X = np.array([[140.0, 9], [154.0, 1]])    # sweet, sour
new = np.array([153.0, 9])
print("raw nearest:", ((X - new) ** 2).sum(axis=1).argmin())

spread = np.array([20.0, 3])              # from the training rows
Z, z = X / spread, new / spread
print("scaled nearest:", ((Z - z) ** 2).sum(axis=1).argmin())`),
      { ul: [ "The new fruit is as sweet as row 0. Unscaled, 13 grams counted for more than 8 points of sweetness." ] },
      { h: "sort where argsort was meant — IndexError" },
      run("pit-sort", "distances are not row numbers", P`
import numpy as np

y = np.array([0, 1, 1])
d = np.array([4.0, 9.0, 1.0])
nearest = np.sort(d)[:2].astype(int)
print(nearest)
print(y[nearest])`),
      { h: "Scoring on the stored rows" },
      run("pit-self", "every point votes for itself", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(200, 2))
y = rng.integers(0, 2, 200)               # coin tosses
d = ((X[:, None] - X[None]) ** 2).sum(axis=2)
print("k = 1 on its own rows:", (y[d.argmin(axis=1)] == y).mean())
d[np.arange(200), np.arange(200)] = np.inf
print("not allowed itself:", (y[d.argmin(axis=1)] == y).mean())`),
      page("Choosing"),
      { table: { head: ["", "k-NN", "Logistic regression"], rows: [
        ["training", "none", "gradient descent"],
        ["prediction", "slow: every row", "fast: one weight a feature"],
        ["boundary", "any shape", "straight"],
        ["to keep", "all the data", "the weights"],
        ["many features", "poor", "good"],
        ["explains itself by", "similar examples", "a weight for each feature"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** PB1.2 for the distances and the scaling; PB1.1 for the split.",
        "**Computer Science:** this is a linear search over the data, O(n) for each question. Trees and hashing speed it up.",
        "**Next:** PB1.7 uses the same distances with no labels at all.",
        "**Later:** PB3 finds passages of text with the nearest meaning in exactly this way."
      ] },
      page("Good practice"),
      { ul: [
        "Try a few values of k on validation rows. The square root of n is a common first guess.",
        "Standardise with the training numbers.",
        "Drop features that do not matter: each one adds noise to the distance.",
        "Use it early, as a second baseline."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Three neighbours* and *Which k?*" ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["distances to one point", "`((X - p) ** 2).sum(axis=1)`"],
        ["the k nearest rows", "`d.argsort(kind=\"stable\")[:k]`"],
        ["their vote", "`np.bincount(y[nearest]).argmax()`"],
        ["a quantity", "`y[nearest].mean()`"],
        ["all pairs", "`((A[:, None] - B[None]) ** 2).sum(axis=2)`"],
        ["k too small", "copies noise: overfits"],
        ["k too large", "always the common class: underfits"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
d = np.array([3.0, 0.5, 2.0, 1.0])
y = np.array([0, 1, 0, 0])
near = d.argsort()[:3]
print(near, np.bincount(y[near]).argmax())`, why: "Rows 1, 3 and 2 are nearest. Their labels are 1, 0 and 0, so 0 wins.", concepts: ["ml-knn"] },
        { id: "p2", src: P`
import numpy as np
d = np.array([3.0, 0.5, 2.0, 1.0])
y = np.array([0, 1, 0, 0])
for k in [1, 4]:
    print(k, np.bincount(y[d.argsort()[:k]]).argmax())`, why: "One neighbour copies a single row; four are the whole set, so the common class wins.", concepts: ["ml-k"] },
        { id: "p3", src: P`
import numpy as np
print(np.bincount([2, 1, 2, 1, 0]).argmax())`, why: "1 and 2 have two votes each. argmax takes the first.", concepts: ["ml-knn"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to get the numbers of the two nearest rows.", src: "import numpy as np\n\nd = np.array([7.0, 2.0, 9.0, 4.0])\nprint(d.@@()[:2])", out: "[1 3]", answer: "argsort", concepts: ["ml-knn"] } ],
      bug: [ { id: "b1", q: "It should print 1, the label most of the three nearest have.", src: "import numpy as np\n\nd = np.array([1.0, 2.0, 3.0, 8.0, 9.0])\ny = np.array([1, 1, 0, 0, 0])\nk = 3\nnearest = d.argsort()\nprint(np.bincount(y[nearest]).argmax())", out: "1", fixedText: "prints 1", why: "Every row voted. Keep the first k: `d.argsort()[:k]`.", concepts: ["ml-knn"] } ]
    },
    flashcards: [
      ["How does k-NN classify a point?", "The most common label among its k nearest training rows."],
      ["What happens when k-NN is trained?", "Nothing: it stores the data."],
      ["k = 1: what goes wrong?", "It copies noise. Perfect in training, worse on new data."],
      ["k close to n?", "It almost always says the most common class."],
      ["Why standardise for k-NN?", "The feature with the biggest numbers would decide the distance."],
      ["Which NumPy call gives the nearest row numbers?", "`d.argsort()[:k]`"],
      ["The curse of dimensionality?", "With many features every point is about equally far away."]
    ],
    quiz: [
      { q: "The training set grows from 1,000 rows to 1,000,000. Each k-NN prediction is…", opts: ["no slower, since training is already done", "about a thousand times slower", "faster", "impossible"], ans: 1, why: "It measures the distance to every stored row." },
      { q: "k-NN scores 100% on its own training rows. Most likely…", opts: ["the model is very good", "the features are standardised", "the test set is much too small", "k is 1"], ans: 3, why: "Each point is its own nearest neighbour." },
      { q: "Income in pounds and age in years go in unscaled. The neighbours are chosen…", opts: ["almost only by income", "almost only by age, the smaller number", "equally by both", "at random"], ans: 0, why: "A gap of 1,000 pounds swamps a gap of 40 years." },
      { q: "Why choose an odd k for two classes?", opts: ["It is faster to sort", "It uses more of the data", "The vote cannot tie", "Distances are odd"], ans: 2, why: "An odd number of votes cannot split evenly between two." }
    ]
  });

  K.add({ tasks: {
    "PB1.6-three": { lesson: "PB1.6", title: "Three neighbours", tier: "warm-up", minutes: 15, concepts: ["ml-knn"], requires: ["ml-distance"],
      statement: ["The first line is `k`, the second a new point. Each later line is a training row: its numbers, then its label, a word.", "Print the labels of the `k` nearest rows, nearest first, split by spaces. Then print the winning label. If labels tie, the one whose first appearance is nearer wins. Rows that are equally far keep their order."],
      starter: "import sys\n\nimport numpy as np\n\nk = int(input())\nnew = np.array(input().split(), dtype=float)\nrows = [line.split() for line in sys.stdin]\n",
      examples: [{ stdin: "3\n1 1\n0 0 cat\n9 9 dog\n2 2 dog\n1 0 cat", out: "cat cat dog\ncat" }],
      hidden: [{ stdin: "4\n0\n4 b\n1 b\n2 a\n3 a\n9 a", out: "b a a b\nb" }, { stdin: "1\n5 5\n5 4 x\n5 5 y\n5 6 x", out: "y\ny" }],
      hints: ["labels = [r[-1] for r in rows], and X = np.array([r[:-1] for r in rows], dtype=float).", "order = ((X - new) ** 2).sum(axis=1).argsort(kind=\"stable\")[:k]", "max(near, key=near.count) keeps the first of equals, and near is already in order of distance."],
      answer: P`
import sys

import numpy as np

k = int(input())
new = np.array(input().split(), dtype=float)
rows = [line.split() for line in sys.stdin]
labels = [r[-1] for r in rows]
X = np.array([r[:-1] for r in rows], dtype=float)
order = ((X - new) ** 2).sum(axis=1).argsort(kind="stable")[:k]
near = [labels[i] for i in order]
print(*near)
print(max(near, key=near.count))` },
    "PB1.6-k": { lesson: "PB1.6", title: "Which k?", tier: "core", minutes: 25, concepts: ["ml-k", "ml-knn"], requires: ["ml-scale", "ml-baseline"],
      statement: ["The first line is the values of `k` to try, all odd. The second is `n`. Then come `n` training rows and, after them, validation rows. A row is its features and a label, 0 or 1.", "Standardise the features with the training mean and deviation (divide by 1 if the deviation is 0). For each `k`, print it with its accuracy on the validation rows, to two decimal places.", "Then print `best K`: the highest accuracy, and the smallest `k` on a tie."],
      starter: "import sys\n\nimport numpy as np\n\nks = [int(k) for k in input().split()]\nn = int(input())\nrows = np.array([line.split() for line in sys.stdin], dtype=float)\nX, y = rows[:, :-1], rows[:, -1].astype(int)\n",
      examples: [{ stdin: "1 3 5\n5\n1 100 0\n2 300 0\n3 200 1\n8 100 1\n9 300 1\n2 200 0\n7 200 1\n8 300 1\n1 200 0", out: "1 0.50\n3 1.00\n5 0.50\nbest 3" }],
      hidden: [{ stdin: "3 1\n4\n0 0\n1 0\n2 1\n3 1\n0.4 0\n2.8 1", out: "3 1.00\n1 1.00\nbest 1" }],
      hints: ["mean, std = X[:n].mean(axis=0), X[:n].std(axis=0), then standardise every row with them.", "order = distances.argsort(axis=1, kind=\"stable\") once; then order[:, :k] for each k.", "y_train[order[:, :k]].mean(axis=1) > 0.5 is the vote when k is odd."],
      answer: P`
import sys

import numpy as np

ks = [int(k) for k in input().split()]
n = int(input())
rows = np.array([line.split() for line in sys.stdin], dtype=float)
X, y = rows[:, :-1], rows[:, -1].astype(int)
mean, std = X[:n].mean(axis=0), X[:n].std(axis=0)
std[std == 0] = 1
Z = (X - mean) / std
d = ((Z[n:, None] - Z[None, :n]) ** 2).sum(axis=2)
order = d.argsort(axis=1, kind="stable")
scores = {}
for k in ks:
    guess = y[:n][order[:, :k]].mean(axis=1) > 0.5
    scores[k] = (guess == y[n:]).mean()
    print(f"{k} {scores[k]:.2f}")
print("best", max(sorted(scores), key=scores.get))` }
  } });

  K.add({ cards: {
    "pb16-vote": { lesson: "PB1.6", kind: "predict", concepts: ["ml-knn", "ml-k"], vary: function (r) {
      var d = [], left = [1, 2, 3, 4, 5, 6, 7, 8, 9]; for (var i = 0; i < 5; i++) d.push(left.splice(r(left.length), 1)[0]);
      var y = some(r, 5, 0, 1); y[r(5)] = 1; y[d.indexOf(Math.min.apply(null, d))] = r(2);
      return { prompt: "What does this print?", src: "import numpy as np\n\nd = np.array([" + d.join(", ") + "])\ny = np.array([" + y.join(", ") + "])\nfor k in [1, 3]:\n    near = d.argsort()[:k]\n    print(near, np.bincount(y[near]).argmax())", why: "argsort gives row numbers, nearest first. Their labels vote." }; } },
    "pb16-write": { lesson: "PB1.6", kind: "write", concepts: ["ml-knn"], vary: function (r) {
      var one = function () { var p = 10 + r(20), w = r(2), xs = [p - 1, p + 2, p + 9, p - 12, p - 3], ys = [w, 1 - w, 1 - w, 1 - w, w], at = [0, 1, 2, 3, 4], order = []; while (at.length) order.push(at.splice(r(at.length), 1)[0]);
        return { stdin: p + "\n" + order.map(function (i) { return xs[i]; }).join(" ") + "\n" + order.map(function (i) { return ys[i]; }).join(" "), out: String(w) }; };
      return { prompt: "The lines are a new value, the training values, and their labels (0 or 1). Print the label the 3 nearest vote for.", starter: "import numpy as np\n\nnew = float(input())\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=int)\n",
        cases: [one(), one(), one()], answer: "import numpy as np\n\nnew = float(input())\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=int)\nnear = np.abs(x - new).argsort()[:3]\nprint(np.bincount(y[near]).argmax())" }; } },
    "pb16-k": { lesson: "PB1.6", kind: "write", concepts: ["ml-k"], vary: function (r) {
      var one = function () { var ks = pick(r, [[1, 3, 5], [3, 7, 9], [1, 5, 11]]), s = [], top = 70 + r(25), at = r(3); for (var i = 0; i < 3; i++) s.push(i === at ? top : top - 1 - r(9)); if (r(3) === 0) s[2] = top;
        var best = ks[s.indexOf(top)]; return { stdin: ks.map(function (k, i) { return k + " " + (s[i] / 100).toFixed(2); }).reverse().join("\n"), out: String(best) }; };
      return { prompt: "Each line is a value of `k` and its validation accuracy. Print the `k` with the best accuracy, and the smallest one on a tie.", starter: "import sys\n\nrows = [line.split() for line in sys.stdin]\n",
        cases: [one(), one(), one()], answer: "import sys\n\nrows = [line.split() for line in sys.stdin]\nscores = {int(k): float(a) for k, a in rows}\nprint(max(sorted(scores), key=scores.get))" }; } }
  } });

  /* ================================================================
     PB1.7 k-means clustering
     ================================================================ */
  K.add({ concepts: {
    "ml-kmeans": { name: "k-means", lesson: "PB1.7", about: "assign to the nearest centre, move the centres, repeat" },
    "ml-inertia": { name: "Inertia and the elbow", lesson: "PB1.7", about: "how tight the groups are, and how many to ask for" }
  } });

  K.lesson("PB1.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "So far every example came with its answer. Often there are none.",
        "A shop has a thousand customers and wants to know if they fall into a few kinds. Nobody has labelled them.",
        "Finding groups without labels is **clustering**. Learning without labels is **unsupervised** learning; with labels it is **supervised**."
      ] },
      page("Core idea"),
      { ul: [
        "Suppose there are k groups, each with a centre.",
        "**Assign:** give every point to its nearest centre.",
        "**Update:** move each centre to the mean of its points.",
        "Repeat until nothing changes."
      ] },
      run("round", "two rounds, by hand", P`
import numpy as np

x = np.array([1.0, 2, 3, 10, 11, 12])
centres = np.array([1.0, 3.0])            # a poor start

for step in range(1, 4):
    gaps = np.abs(x[:, None] - centres)   # (6, 2)
    group = gaps.argmin(axis=1)
    centres = np.array([x[group == c].mean() for c in range(2)])
    print(f"round {step}: groups {group}, centres {np.round(centres, 2)}")`),
      { ul: [ "Both centres began at the left. In round 2 the 3 changes sides, and the groups are right." ] },
      text("one round", P`
centres  ->  nearest centre for each point  ->  mean of each group
   ^                                                  |
   └──────────────── the new centres ─────────────────┘`),
      page("Rules"),
      { ul: [
        "You choose **k**. The method finds where the groups are, not how many there are.",
        "The start matters. The usual start is k different points from the data, chosen at random.",
        "It stops when no point changes group. It always does stop.",
        "The score is the **inertia**: the squared distance from each point to its own centre, added up. No round makes it bigger.",
        "It uses distance, so standardise the features first."
      ] },
      run("kmeans", "the whole algorithm", P`
import numpy as np


def kmeans(X, k, rng, rounds=100):
    centres = X[rng.choice(len(X), k, replace=False)]
    for _ in range(rounds):
        d = ((X[:, None] - centres[None]) ** 2).sum(axis=2)    # (n, k)
        group = d.argmin(axis=1)
        new = np.array([X[group == c].mean(axis=0) if (group == c).any() else centres[c]
                        for c in range(k)])
        if np.allclose(new, centres):
            break
        centres = new
    return centres, group, d.min(axis=1).sum()


# made-up data: three clouds of 50 points
rng = np.random.default_rng(0)
middles = np.array([[1.0, 1], [7, 1], [4, 6]])
X = np.concatenate([m + rng.normal(size=(50, 2)) for m in middles])

centres, group, inertia = kmeans(X, 3, np.random.default_rng(1))
print(np.round(centres[centres[:, 0].argsort()], 1))
print("sizes:", sorted(np.bincount(group).tolist()))
print("inertia:", round(inertia))`),
      { ul: [ "It was told nothing but k = 3. The centres it found are close to the ones that made the data." ] },
      page("Variations"),
      { h: "The start decides the finish" },
      run("starts", "try several, keep the smallest inertia", P`
import numpy as np


def kmeans(X, centres):
    for _ in range(50):
        d = ((X[:, None] - centres[None]) ** 2).sum(axis=2)
        group = d.argmin(axis=1)
        centres = np.array([X[group == c].mean(axis=0) if (group == c).any() else centres[c]
                            for c in range(len(centres))])
    return d.min(axis=1).sum()


rng = np.random.default_rng(0)
X = np.concatenate([[m, 0] + rng.normal(0, 0.5, (30, 2)) for m in [0, 4, 20, 24]])
found = []
for seed in range(8):
    start = X[np.random.default_rng(seed).choice(len(X), 4, replace=False)]
    found.append(round(kmeans(X, start)))
print(found)
print("keep:", min(found))`),
      { ul: [
        "Only one of these eight starts found the four groups. In the others one centre covers two groups, while two centres share another.",
        "No single step improves it, so it stays there. The cure is to start again and compare inertias."
      ] },
      { h: "How many groups? The elbow" },
      run("elbow", "inertia for each k", P`
import numpy as np


def best_inertia(X, k):
    results = []
    for seed in range(5):
        centres = X[np.random.default_rng(seed).choice(len(X), k, replace=False)]
        for _ in range(25):
            d = ((X[:, None] - centres[None]) ** 2).sum(axis=2)
            group = d.argmin(axis=1)
            centres = np.array([X[group == c].mean(axis=0) if (group == c).any() else centres[c]
                                for c in range(k)])
        results.append(d.min(axis=1).sum())
    return min(results)


rng = np.random.default_rng(0)
X = np.concatenate([m + rng.normal(size=(50, 2)) for m in ([0, 0], [6, 0], [3, 5])])
top = best_inertia(X, 1)
for k in range(1, 7):
    now = best_inertia(X, k)
    print(k, f"{now:6.0f}", "#" * round(now / top * 40))`),
      { ul: [
        "More centres always fit more tightly, so the smallest inertia is no guide: with k = n it is 0.",
        "Look for the **elbow**, where the big falls stop. Here that is 3."
      ] },
      { h: "It finds groups that are not there" },
      run("none", "points scattered evenly", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.uniform(size=(300, 2))            # no groups at all
centres = X[:3].copy()
for _ in range(50):
    group = ((X[:, None] - centres[None]) ** 2).sum(axis=2).argmin(axis=1)
    centres = np.array([X[group == c].mean(axis=0) for c in range(3)])
print("three neat groups:", np.bincount(group))`),
      { ul: [ "Ask for three and you get three, always. Whether they *mean* anything is for you to judge." ] },
      { h: "Fewer colours in a picture" },
      run("colours", "each pixel becomes its centre", P`
import numpy as np

# brightness of 12 pixels, 0 to 255
pixels = np.array([12.0, 20, 15, 200, 210, 190, 90, 100, 18, 95, 205, 14])
centres = np.array([0.0, 128, 255])
for _ in range(10):
    group = np.abs(pixels[:, None] - centres).argmin(axis=1)
    centres = np.array([pixels[group == c].mean() for c in range(3)])
print("palette:", np.round(centres, 1))
print("codes:  ", group)`),
      { ul: [ "Three brightnesses and twelve small codes in place of twelve numbers. This is a form of lossy compression." ] },
      page("Pitfalls"),
      { h: "A comma in the wrong place — SyntaxError" },
      run("pit-comp", "a comprehension takes no comma before for", P`
import numpy as np

x = np.array([1.0, 2, 9])
group = np.array([0, 0, 1])
print([x[group == c].mean(), for c in range(2)])`),
      { h: "A centre with no points" },
      run("pit-empty", "0 divided by 0 is nan, and it spreads", P`
import numpy as np

x = np.array([1.0, 2, 3])
centres = np.array([2.0, 50.0])
group = np.abs(x[:, None] - centres).argmin(axis=1)
with np.errstate(invalid="ignore"):
    for c in range(2):
        mine = x[group == c]
        print(f"centre {c}: {len(mine)} points, mean {np.float64(mine.sum()) / len(mine)}")`),
      { ul: [ "Leave such a centre where it is, as `kmeans` above does, or move it to a point chosen at random." ] },
      { h: "The centres are a view of the data" },
      run("pit-view", "moving a centre changes a point", P`
import numpy as np

x = np.array([1.0, 2, 9])
centres = x[:2]            # needs .copy()
centres[1] = 5.5
print(x)`),
      { h: "Group numbers are only names" },
      run("pit-names", "the same grouping, no matches", P`
import numpy as np

run_a = np.array([0, 0, 1, 1, 2])
run_b = np.array([2, 2, 0, 0, 1])
print("same numbers:", (run_a == run_b).mean())
pairs_a = run_a[:, None] == run_a
pairs_b = run_b[:, None] == run_b
print("same pairs together:", (pairs_a == pairs_b).mean())`),
      { h: "One feature with huge numbers" },
      run("pit-scale", "visits a month, pounds a year", P`
import numpy as np

X = np.array([[1.0, 5000], [1, 9000], [20, 5100], [20, 8900]])


def groups(X):
    centres = X[[0, 3]]
    for _ in range(10):
        g = ((X[:, None] - centres[None]) ** 2).sum(axis=2).argmin(axis=1)
        centres = np.array([X[g == c].mean(axis=0) for c in range(2)])
    return g


print("raw:", groups(X))
print("visits in the thousands:", groups(X * [1000, 1]))`),
      { ul: [ "The units decided the groups. Standardise, so that no feature wins by its unit alone." ] },
      page("Connections"),
      { ul: [
        "**Back:** PB1.2 for distances to several points at once; PB1.6 also works by nearness, but with labels.",
        "**Maths:** the mean is the value with the smallest total squared distance to a set of numbers. That is why the update step can only help.",
        "**Computer Science:** each round is O(nkd). It is a heuristic: good answers quickly, not always the best.",
        "**Next:** PB1.8 returns to labels, with a model you can read."
      ] },
      page("Good practice"),
      { ul: [
        "Run it from several starts and keep the smallest inertia.",
        "Describe each group from its centre, in the original units.",
        "Check a few members of each group by eye.",
        "k-means likes round groups of similar size. Long or nested shapes need another method."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *One round* and *Until it settles*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["distances to every centre", "`d = ((X[:, None] - centres[None]) ** 2).sum(axis=2)`"],
        ["the assignment", "`group = d.argmin(axis=1)`"],
        ["a new centre", "`X[group == c].mean(axis=0)`"],
        ["the inertia", "`d.min(axis=1).sum()`"],
        ["random starting points", "`X[rng.choice(len(X), k, replace=False)]`"],
        ["the size of each group", "`np.bincount(group, minlength=k)`"],
        ["finished", "`np.allclose(new, centres)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
x = np.array([1.0, 4, 6, 9])
centres = np.array([2.0, 8.0])
print(np.abs(x[:, None] - centres).argmin(axis=1))`, why: "4 is 2 from the first centre and 4 from the second; 6 is the other way round.", concepts: ["ml-kmeans"] },
        { id: "p2", src: P`
import numpy as np
x = np.array([1.0, 3, 10, 20])
group = np.array([0, 0, 1, 1])
print([float(x[group == c].mean()) for c in range(2)])`, why: "Each centre moves to the mean of its own points.", concepts: ["ml-kmeans"] },
        { id: "p3", src: P`
import numpy as np
x = np.array([1.0, 3, 10])
centres = np.array([2.0, 10.0])
d = (x[:, None] - centres) ** 2
print(d.min(axis=1).sum())`, why: "1 and 3 are each 1 from their centre, and 10 is on its own: 1 + 1 + 0.", concepts: ["ml-inertia"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to give each point to its nearest centre.", src: "import numpy as np\n\nd = np.array([[4.0, 1.0], [0.5, 9.0], [2.0, 3.0]])\nprint(d.argmin(axis=@@))", out: "[1 0 0]", answer: "1", concepts: ["ml-kmeans"] } ],
      bug: [ { id: "b1", q: "It should print the inertia, 4.0.", src: "import numpy as np\n\nx = np.array([1.0, 3, 9, 11])\ncentres = np.array([2.0, 10.0])\nd = (x[:, None] - centres) ** 2\nprint(d.sum())", out: "4.0", fixedText: "prints 4.0", why: "Only the nearest centre counts for each point: `d.min(axis=1).sum()`.", concepts: ["ml-inertia"] } ]
    },
    flashcards: [
      ["The two steps of k-means?", "Assign each point to its nearest centre; move each centre to the mean of its points."],
      ["Supervised or unsupervised?", "Unsupervised: there are no labels."],
      ["What is inertia?", "The squared distances from each point to its own centre, added up."],
      ["Why not choose the k with the smallest inertia?", "It falls with every extra centre, down to 0 when k = n."],
      ["What is the elbow?", "The k after which inertia stops falling by much."],
      ["Why run it from several starts?", "A poor start can settle in a poor answer."],
      ["The data has no groups. What does k-means find?", "k groups all the same."]
    ],
    quiz: [
      { q: "Between two rounds of k-means the inertia can…", opts: ["go up or down", "go up, but only while the groups are still changing", "never go up", "go below zero"], ans: 2, why: "Each step can only bring points and centres closer, or leave them." },
      { q: "Two runs number the same groups 0, 1, 2 and 2, 0, 1. This means…", opts: ["the runs disagree", "one run stopped too early", "k is wrong", "nothing"], ans: 3, why: "The numbers are only names." },
      { q: "Inertia for k = 1 to 5: 900, 420, 130, 118, 109. Which k?", opts: ["3", "5, which has the smallest inertia", "1", "2"], ans: 0, why: "The large falls stop after 3." },
      { q: "A centre is left with no points. A sensible thing to do is…", opts: ["stop with an error", "leave it, or move it to a random point", "set it to 0", "take the mean of the empty group and go on"], ans: 1, why: "The mean of nothing is nan, which spoils every later distance." }
    ]
  });

  K.add({ tasks: {
    "PB1.7-round": { lesson: "PB1.7", title: "One round", tier: "warm-up", minutes: 15, concepts: ["ml-kmeans"], requires: ["ml-distance"],
      statement: ["The first line is `k`. The next `k` lines are centres, and the lines after them are points.", "Do one round. Print the group of each point on one line, split by spaces (from 0; the smaller number on a tie). Then print each new centre, its numbers to two decimal places. A centre with no points stays where it is."],
      starter: "import sys\n\nimport numpy as np\n\nk = int(input())\nrows = np.array([line.split() for line in sys.stdin], dtype=float)\ncentres, X = rows[:k], rows[k:]\n",
      examples: [{ stdin: "2\n0 0\n10 10\n1 1\n2 0\n9 9\n8 12", out: "0 0 1 1\n1.50 0.50\n8.50 10.50" }],
      hidden: [{ stdin: "3\n0\n5\n99\n1\n4\n7", out: "0 1 1\n1.00\n5.50\n99.00" }, { stdin: "2\n0\n4\n2\n6", out: "0 1\n2.00\n6.00" }],
      hints: ["d = ((X[:, None] - centres[None]) ** 2).sum(axis=2) has one row a point and one column a centre.", "group = d.argmin(axis=1), then X[group == c].mean(axis=0) for each c.", "(group == c).any() tells you if the centre has any points."],
      answer: P`
import sys

import numpy as np

k = int(input())
rows = np.array([line.split() for line in sys.stdin], dtype=float)
centres, X = rows[:k], rows[k:]
group = ((X[:, None] - centres[None]) ** 2).sum(axis=2).argmin(axis=1)
print(*group)
for c in range(k):
    centre = X[group == c].mean(axis=0) if (group == c).any() else centres[c]
    print(" ".join(f"{v:.2f}" for v in centre))` },
    "PB1.7-settle": { lesson: "PB1.7", title: "Until it settles", tier: "core", minutes: 25, concepts: ["ml-kmeans", "ml-inertia"], requires: ["py-def"],
      statement: ["The first line is one or more values of `k`. The later lines are points.", "For each `k`, start with the **first k points** as the centres. Repeat the two steps until no point changes group; a centre with no points stays where it is.", "Print `k`, the group sizes in order of group number, and the inertia from the final centres to two decimal places, as in the example."],
      starter: "import sys\n\nimport numpy as np\n\nks = [int(k) for k in input().split()]\nX = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "1 2\n1 1\n1 2\n8 8\n9 8\n2 1", out: "k=1 sizes 5 inertia 116.80\nk=2 sizes 3 2 inertia 1.83" }],
      hidden: [{ stdin: "3\n0\n1\n2\n10\n11\n30", out: "k=3 sizes 1 2 3 inertia 254.50" }, { stdin: "2 3\n5\n5\n5\n9", out: "k=2 sizes 1 3 inertia 0.00\nk=3 sizes 1 3 0 inertia 0.00" }],
      hints: ["centres = X[:k].copy(), and group = None before the loop.", "In the loop: work out the new groups, stop if they equal the old ones, else move the centres.", "np.bincount(group, minlength=k) also counts the empty groups."],
      answer: P`
import sys

import numpy as np

ks = [int(k) for k in input().split()]
X = np.array([line.split() for line in sys.stdin], dtype=float)


def kmeans(k):
    centres, group = X[:k].copy(), None
    while True:
        d = ((X[:, None] - centres[None]) ** 2).sum(axis=2)
        new = d.argmin(axis=1)
        if group is not None and (new == group).all():
            return group, d.min(axis=1).sum()
        group = new
        for c in range(k):
            if (group == c).any():
                centres[c] = X[group == c].mean(axis=0)


for k in ks:
    group, inertia = kmeans(k)
    print(f"k={k} sizes", *np.bincount(group, minlength=k), f"inertia {inertia:.2f}")` }
  } });

  K.add({ cards: {
    "pb17-assign": { lesson: "PB1.7", kind: "predict", concepts: ["ml-kmeans"], vary: function (r) {
      var a = r(5), b = a + 9 + 2 * r(4), xs = []; for (var i = 0; i < 4; i++) xs.push(i % 2 ? b - 1 - r(3) : a + r(4));
      return { prompt: "What does this print?", src: "import numpy as np\n\nx = np.array([" + xs.join(", ") + "])\ncentres = np.array([" + b + ", " + a + "])\ngroup = np.abs(x[:, None] - centres).argmin(axis=1)\nprint(group)\nprint([float(x[group == c].mean()) for c in range(2)])", why: "Each point takes the number of its nearest centre, and each centre becomes the mean of its points." }; } },
    "pb17-inertia": { lesson: "PB1.7", kind: "write", concepts: ["ml-inertia"], vary: function (r) {
      var one = function () { var c = [r(10), 20 + r(10)], x = [], t = 0; for (var i = 0; i < 5; i++) { var g = r(2), e = r(9) - 4; x.push(c[g] + e); t += e * e; } return { stdin: c.join(" ") + "\n" + x.join(" "), out: t.toFixed(1) }; };
      return { prompt: "The first line is the centres and the second the points, all single numbers. Print the inertia to 1 decimal place.", starter: "import numpy as np\n\ncentres = np.array(input().split(), dtype=float)\nx = np.array(input().split(), dtype=float)\n",
        cases: [one(), one()], answer: "import numpy as np\n\ncentres = np.array(input().split(), dtype=float)\nx = np.array(input().split(), dtype=float)\nprint(f\"{((x[:, None] - centres) ** 2).min(axis=1).sum():.1f}\")" }; } }
  } });

  /* ================================================================
     PB1.8 Decision trees
     ================================================================ */
  /* the lesson's own tree, saved beside the later listings as tree.py */
  var TREE = P`
import numpy as np


def gini(y):
    share = np.bincount(y) / len(y)
    return 1 - (share ** 2).sum()


def best_split(X, y):
    best = None
    for f in range(X.shape[1]):
        values = np.unique(X[:, f])
        for t in (values[:-1] + values[1:]) / 2:
            left = X[:, f] <= t
            n = left.sum()
            cost = (n * gini(y[left]) + (len(y) - n) * gini(y[~left])) / len(y)
            if best is None or cost < best[0]:
                best = cost, f, float(t)
    return best


def grow(X, y, depth):
    split = best_split(X, y) if depth > 0 and gini(y) > 0 else None
    if split is None:
        return int(np.bincount(y).argmax())            # a leaf
    _, f, t = split
    left = X[:, f] <= t
    return f, t, grow(X[left], y[left], depth - 1), grow(X[~left], y[~left], depth - 1)


def answer(node, row):
    while isinstance(node, tuple):
        f, t, left, right = node
        node = left if row[f] <= t else right
    return node


def predict(node, X):
    return np.array([answer(node, row) for row in X])
`;

  K.add({ concepts: {
    "ml-gini": { name: "Gini impurity", lesson: "PB1.8", about: "how mixed a group is, and the split that unmixes it" },
    "ml-tree": { name: "Decision trees", lesson: "PB1.8", about: "questions, leaves, depth" }
  } });

  K.lesson("PB1.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A weight or a distance is hard to explain to someone who was turned down for a loan.",
        "A list of questions is not: *Is the wind over 10? Is it under 32? Is it dry? Then yes.*",
        "A **decision tree** learns such questions from the data. It is a flowchart that writes itself."
      ] },
      page("Core idea"),
      run("hand", "a tree is nested ifs", P`
def fly_kite(wind, rain):
    if wind <= 10:
        return "no"            # too calm
    if wind <= 32:
        return "yes" if rain <= 1 else "no"
    return "no"                # too strong


for day in [(5, 0), (20, 0), (20, 6), (40, 0)]:
    print(day, fly_kite(*day))`),
      { ul: [
        "Each question looks at **one feature** and compares it with **one number**.",
        "Each answer leads to another question or to a **leaf**, which gives the prediction.",
        "Training means choosing the questions. A good question leaves two groups that are each nearly all one class."
      ] },
      page("Rules"),
      { h: "How mixed is a group? Gini impurity" },
      { ul: [
        "Take the share of each class, square it, add them up, and take that from 1.",
        "3 yes and 1 no: the shares are 3/4 and 1/4. `1 - (9/16 + 1/16) = 6/16 = 0.375`.",
        "All one class: `1 - 1 = 0`, **pure**. Half and half: 0.5, the worst two classes can be.",
        "In words: the chance that two members picked at random, with replacement, are of different classes."
      ] },
      run("gini", "the same sum in code", P`
import numpy as np


def gini(y):
    share = np.bincount(y) / len(y)
    return 1 - (share ** 2).sum()


print(gini(np.array([1, 1, 1, 0])))
print(gini(np.array([1, 1, 1, 1])))
print(gini(np.array([1, 0, 1, 0])))`),
      { h: "How good is a question?" },
      { ul: [
        "Split the rows by its answer, and find the Gini of each side.",
        "Take their mean, **weighted by size**: a big pure group is worth more than a tiny one.",
        "Try every feature, and every threshold halfway between two neighbouring values. Keep the lowest."
      ] },
      run("best", "every threshold on one feature", P`
import numpy as np


def gini(y):
    share = np.bincount(y) / len(y)
    return 1 - (share ** 2).sum()


# made-up days: wind in km/h, and did the kite fly
wind = np.array([5, 8, 12, 15, 22, 28])
flew = np.array([0, 0, 1, 1, 1, 0])
print(f"before: {gini(flew):.3f}")
for t in (wind[:-1] + wind[1:]) / 2:
    left = wind <= t
    cost = left.mean() * gini(flew[left]) + (~left).mean() * gini(flew[~left])
    print(f"wind <= {t:4}: {flew[left]} {flew[~left]} {cost:.3f}")`),
      { ul: [ "`wind <= 10` wins. Its left side is pure, and only one day is out of place on the right." ] },
      page("Variations"),
      { h: "Growing the tree" },
      { p: "Find the best question, split the rows, and do the same to each side. That is recursion, and it needs somewhere to stop:" },
      { ul: [
        "the group is pure, or",
        "the tree is as deep as you allow, or",
        "no question can split the rows."
      ] },
      run("grow", "learnt from twelve days", TREE.replace(/\n\ndef answer[\s\S]*$/, "") + P`


def show(node, names, indent=""):
    if not isinstance(node, tuple):
        print(indent + ("yes" if node else "no"))
        return
    f, t, left, right = node
    print(f"{indent}{names[f]} <= {t}?")
    show(left, names, indent + "    ")
    print(f"{indent}else")
    show(right, names, indent + "    ")


wind = [5, 8, 12, 15, 18, 22, 25, 28, 36, 40, 14, 20]
rain = [0, 1, 0, 1, 0, 0, 1, 0, 0, 2, 5, 6]
flew = np.array([0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0])
show(grow(np.column_stack([wind, rain]), flew, 3), ["wind", "rain"])`),
      { ul: [
        "It found the rules we wrote by hand, in an order of its own.",
        "A tree here is a tuple `(feature, threshold, left, right)`, and a leaf is a plain number."
      ] },
      { h: "Using it" },
      run("use", "`tree.py` holds the functions above", P`
import numpy as np

from tree import answer, grow

X = np.array([[1, 7], [2, 3], [6, 2], [7, 8], [8, 1], [9, 9]])
y = np.array([0, 0, 1, 2, 1, 2])
tree = grow(X, y, 5)
print(tree[0], tree[1])
for row in [(0, 0), (9, 0), (9, 10)]:
    print(row, answer(tree, row))`, "", { "tree.py": TREE }),
      { ul: [ "Three classes need no change at all. Nor do unscaled features: a threshold does not care about units." ] },
      { h: "Too deep: it memorises" },
      run("depth", "one label in five is wrong on purpose", P`
import numpy as np

from tree import grow, predict

rng = np.random.default_rng(0)
X = rng.integers(0, 20, (400, 2))
y = ((X[:, 0] > 9) & (X[:, 1] > 6)).astype(int)
flip = rng.random(400) < 0.2
y[flip] = 1 - y[flip]
X_train, y_train, X_test, y_test = X[:200], y[:200], X[200:], y[200:]

for depth in [1, 2, 4, 8, 16]:
    tree = grow(X_train, y_train, depth)
    a = (predict(tree, X_train) == y_train).mean()
    b = (predict(tree, X_test) == y_test).mean()
    print(f"depth {depth:2}: train {a:.2f}, test {b:.2f}")`, "", { "tree.py": TREE }),
      { ul: [
        "The true rule is two questions, and by depth 2 the test score is about as good as it gets.",
        "Deeper trees ask questions about single wrong labels. Training accuracy climbs; test accuracy falls."
      ] },
      { h: "A forest" },
      run("forest", "many different trees, one vote", P`
import numpy as np

from tree import grow, predict

rng = np.random.default_rng(1)
X = rng.integers(0, 12, (300, 2))
y = (X[:, 0] + X[:, 1] > 11).astype(int)
flip = rng.random(300) < 0.15
y[flip] = 1 - y[flip]
train, test = slice(0, 120), slice(120, 300)

votes = []
for _ in range(15):
    rows = rng.integers(0, 120, 120)          # some twice, some not at all
    votes.append(predict(grow(X[rows], y[rows], 8), X[test]))
alone = [(v == y[test]).mean() for v in votes]
together = np.mean(votes, axis=0) > 0.5
print(f"one tree, on average: {np.mean(alone):.2f}")
print(f"all 15 voting: {(together == y[test]).mean():.2f}")`, "", { "tree.py": TREE }),
      { ul: [
        "Each tree sees its own random sample, so each memorises different noise. The vote cancels much of it.",
        "A **random forest** also lets each question choose from a random few of the features. You lose the readable rules, and usually gain accuracy."
      ] },
      page("Pitfalls"),
      { h: "then is not a Python word — SyntaxError" },
      run("pit-then", "a colon does its job", P`
wind = 20
if wind <= 10 then:
    print("no")`),
      { h: "Nowhere to stop — RecursionError" },
      run("pit-stop", "two equal rows, two different labels", P`
import numpy as np


def grow(x, y):
    if len(set(y.tolist())) == 1:
        return int(y[0])
    left = x <= x.mean()
    if left.all():
        left = x <= x.max()          # no way to split, but it carries on
    return grow(x[left], y[left]), grow(x[~left], y[~left])


print(grow(np.array([3.0, 3.0]), np.array([0, 1])))`),
      { h: "Sizes left out of the mean" },
      run("pit-weight", "a pure group of one looks wonderful", P`
import numpy as np


def gini(y):
    share = np.bincount(y) / len(y)
    return 1 - (share ** 2).sum()


y = np.array([1, 0, 0, 0, 1, 1, 1, 0, 1, 1])
for cut in [1, 4]:
    a, b = y[:cut], y[cut:]
    plain = (gini(a) + gini(b)) / 2
    fair = (len(a) * gini(a) + len(b) * gini(b)) / len(y)
    print(f"cut after {cut}: plain {plain:.3f}, weighted {fair:.3f}")`),
      { h: "No single question helps" },
      run("pit-greedy", "the tree looks one step ahead only", P`
import numpy as np

from tree import best_split, gini, grow

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([0, 1, 1, 0])           # 1 when the two differ
print("before:", gini(y), " best first split:", best_split(X, y)[0])
print("two levels solve it:", grow(X, y, 2))`, "", { "tree.py": TREE }),
      { ul: [ "The first question gains nothing, yet the second level needs it. A rule such as *stop if there is no gain* would give up here." ] },
      page("Connections"),
      { ul: [
        "**Back:** recursion and base cases; PB1.6 for overfitting with a small k.",
        "**Computer Science:** this is a binary tree. An answer costs one comparison a level. Choosing the best split each time is a greedy algorithm.",
        "**Maths:** the Gini sum is the probability of two different outcomes in two independent picks.",
        "**Next:** PB1.9 builds a model that is much harder to read, and far more flexible.",
        "**Later:** PB2.4 finds a good depth without touching the test set."
      ] },
      page("Good practice"),
      { ul: [
        "Limit the depth, or ask for a smallest number of rows in a leaf.",
        "Print the tree and read it. A strange question often shows a fault in the data.",
        "Try a forest when accuracy matters more than the explanation.",
        "Small changes in the data can change the whole tree, so do not read too much into one."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *How mixed?* and *The best question*." ] },
      page("Quick reference"),
      { table: { head: ["Idea", "In code"], rows: [
        ["shares of each class", "`np.bincount(y) / len(y)`"],
        ["Gini impurity", "`1 - (share ** 2).sum()`"],
        ["thresholds to try", "`(values[:-1] + values[1:]) / 2` of the sorted values"],
        ["cost of a split", "`(len(a) * gini(a) + len(b) * gini(b)) / n`"],
        ["a leaf's answer", "`np.bincount(y).argmax()`"],
        ["stop when", "pure, deep enough, or nothing to split"],
        ["scaling", "not needed"],
        ["overfits when", "it is too deep"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
y = np.array([0, 0, 1, 1])
share = np.bincount(y) / len(y)
print(share, 1 - (share ** 2).sum())`, why: "Two equal shares: 1 - (0.25 + 0.25).", concepts: ["ml-gini"] },
        { id: "p2", src: P`
tree = (0, 5, (1, 2, "a", "b"), "c")     # feature, threshold, left, right
row = (4, 7)
node = tree
while isinstance(node, tuple):
    f, t, left, right = node
    node = left if row[f] <= t else right
print(node)`, why: "4 <= 5 goes left; there 7 <= 2 is false, so it goes right.", concepts: ["ml-tree"] },
        { id: "p3", src: P`
import numpy as np
x = np.array([1, 4, 4, 10])
v = np.unique(x)
print((v[:-1] + v[1:]) / 2)`, why: "The different values are 1, 4 and 10. The thresholds lie halfway between neighbours.", concepts: ["ml-tree"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the group's impurity is right.", src: "import numpy as np\n\ny = np.array([1, 1, 1, 0])\nshare = np.bincount(y) / len(y)\nprint(1 - (share @@).sum())", out: "0.375", answer: "** 2", concepts: ["ml-gini"] } ],
      bug: [ { id: "b1", q: "It should print 0.25: the cost of the split, with each side counted by its size.", src: "import numpy as np\n\n\ndef gini(y):\n    share = np.bincount(y) / len(y)\n    return 1 - (share ** 2).sum()\n\n\na, b = np.array([0, 0, 0, 0]), np.array([0, 1, 0, 1])\nc = np.concatenate([a, b])\nprint(gini(a) + gini(b))", out: "0.25", fixedText: "prints 0.25", why: "Weight each side: `(len(a) * gini(a) + len(b) * gini(b)) / len(c)`.", concepts: ["ml-gini"] } ]
    },
    flashcards: [
      ["Gini impurity?", "1 minus the sum of the squared class shares."],
      ["The Gini of a pure group?", "0"],
      ["The Gini of 3 yes and 1 no?", "1 - (9/16 + 1/16) = 0.375"],
      ["How is a split scored?", "The mean Gini of its two sides, weighted by their sizes."],
      ["What is a leaf?", "The end of a branch: it holds the prediction."],
      ["What happens with no depth limit?", "The tree memorises the training rows, noise and all."],
      ["Why is a forest better than one tree?", "Each tree memorises different noise, and the vote cancels much of it."]
    ],
    quiz: [
      { q: "A group has 5 of class A and 5 of class B. Its Gini is…", opts: ["0", "0.5", "1", "0.25, the square of a half"], ans: 1, why: "1 - (0.25 + 0.25)." },
      { q: "Train accuracy 1.00, test accuracy 0.71. For a tree, first try…", opts: ["more depth, so that it learns the test rows too", "standardising", "more classes", "less depth"], ans: 3, why: "It has memorised. Fewer questions make it generalise." },
      { q: "Height is changed from metres to centimetres. The tree's predictions…", opts: ["stay the same", "all change", "are dominated by height from now on", "need a new depth"], ans: 0, why: "The thresholds are 100 times larger, and the groups are the same." },
      { q: "Why weight the two sides by size?", opts: ["To make the numbers smaller", "It is faster than a plain mean", "So a tiny pure group does not win", "Because Gini needs whole numbers to work with"], ans: 2, why: "Cutting off one row always gives one pure side." }
    ]
  });

  K.add({ tasks: {
    "PB1.8-gini": { lesson: "PB1.8", title: "How mixed?", tier: "warm-up", minutes: 12, concepts: ["ml-gini"], requires: ["ml-baseline"],
      statement: ["Two lines, each the labels of one side of a split: whole numbers from 0 up.", "Print the Gini impurity of the first side, of the second, and then the cost of the split (their mean, weighted by size). Three decimal places, one a line."],
      starter: "import numpy as np\n\nleft = np.array(input().split(), dtype=int)\nright = np.array(input().split(), dtype=int)\n",
      examples: [{ stdin: "0 0 0 1\n1 1", out: "0.375\n0.000\n0.250" }],
      hidden: [{ stdin: "0 1 2\n2 2 2 2 2 0", out: "0.667\n0.278\n0.407" }, { stdin: "3\n0 1", out: "0.000\n0.500\n0.333" }],
      hints: ["Write gini(y): the shares are np.bincount(y) / len(y).", "1 - (share ** 2).sum()", "(len(left) * gini(left) + len(right) * gini(right)) / (len(left) + len(right))"],
      answer: P`
import numpy as np

left = np.array(input().split(), dtype=int)
right = np.array(input().split(), dtype=int)


def gini(y):
    share = np.bincount(y) / len(y)
    return 1 - (share ** 2).sum()


a, b = gini(left), gini(right)
print(f"{a:.3f}")
print(f"{b:.3f}")
print(f"{(len(left) * a + len(right) * b) / (len(left) + len(right)):.3f}")` },
    "PB1.8-split": { lesson: "PB1.8", title: "The best question", tier: "core", minutes: 25, concepts: ["ml-tree", "ml-gini"], requires: ["py-def"],
      statement: ["The first line is the feature names. Each later line is a row: its features, then a label (a whole number from 0).", "Try every feature in order, and every threshold halfway between neighbouring different values, smallest first. Keep the first split with the lowest cost.", "Print the question as `name <= threshold` (one decimal place), the cost to three, and then the label each side would answer: the left, then the right (the smaller label on a tie)."],
      starter: "import sys\n\nimport numpy as np\n\nnames = input().split()\nrows = np.array([line.split() for line in sys.stdin], dtype=float)\nX, y = rows[:, :-1], rows[:, -1].astype(int)\n",
      examples: [{ stdin: "wind rain\n5 0 0\n8 1 0\n12 0 1\n15 1 1\n22 0 1\n28 6 0", out: "wind <= 10.0\n0.250\n0 1" }],
      hidden: [{ stdin: "a b\n1 5 1\n2 1 0\n3 6 1\n4 2 0", out: "b <= 3.5\n0.000\n0 1" }, { stdin: "x\n1 2\n1 2\n1 0\n7 1\n8 1", out: "x <= 4.0\n0.267\n2 1" }],
      hints: ["values = np.unique(X[:, f]) is sorted, with no repeats; the thresholds are (values[:-1] + values[1:]) / 2.", "left = X[:, f] <= t is a mask, and y[~left] is the other side.", "Keep (cost, f, t), and replace it only when a cost is lower by more than a tiny amount such as 1e-12."],
      answer: P`
import sys

import numpy as np

names = input().split()
rows = np.array([line.split() for line in sys.stdin], dtype=float)
X, y = rows[:, :-1], rows[:, -1].astype(int)


def gini(y):
    share = np.bincount(y) / len(y)
    return 1 - (share ** 2).sum()


best = None
for f in range(X.shape[1]):
    values = np.unique(X[:, f])
    for t in (values[:-1] + values[1:]) / 2:
        left = X[:, f] <= t
        n = left.sum()
        cost = (n * gini(y[left]) + (len(y) - n) * gini(y[~left])) / len(y)
        if best is None or cost < best[0] - 1e-12:
            best = cost, f, t
cost, f, t = best
left = X[:, f] <= t
print(f"{names[f]} <= {t:.1f}")
print(f"{cost:.3f}")
print(np.bincount(y[left]).argmax(), np.bincount(y[~left]).argmax())` }
  } });

  K.add({ cards: {
    "pb18-gini": { lesson: "PB1.8", kind: "write", concepts: ["ml-gini"], vary: function (r) {
      var one = function () { var n = pick(r, [4, 5, 8, 10]), a = some(r, n, 0, 1 + r(2)), c = [0, 0, 0]; a.forEach(function (v) { c[v]++; });
        return { stdin: a.join(" "), out: (1 - c.reduce(function (s, v) { return s + v * v; }, 0) / (n * n)).toFixed(2) }; };
      /* n of 4 or 8 can end in a 5 at the third place: keep 5 and 10 */
      var good = function () { var v; do { v = one(); } while (v.stdin.split(" ").length % 5); return v; };
      return { prompt: "One line of labels, whole numbers from 0. Print the group's Gini impurity to 2 decimal places.", starter: "import numpy as np\n\ny = np.array(input().split(), dtype=int)\n",
        cases: [good(), good()], answer: "import numpy as np\n\ny = np.array(input().split(), dtype=int)\nshare = np.bincount(y) / len(y)\nprint(f\"{1 - (share ** 2).sum():.2f}\")" }; } },
    "pb18-follow": { lesson: "PB1.8", kind: "predict", concepts: ["ml-tree"], vary: function (r) {
      var a = 3 + r(6), b = 2 + r(6), names = pick(r, [["no", "maybe", "yes"], ["cat", "dog", "fox"], ["red", "green", "blue"]]), rows = [[a, b + 1 + r(3)], [a - 1 - r(2), b], [a + 1 + r(3), r(9)]];
      return { prompt: "What does this print?", src: "def answer(node, row):\n    while isinstance(node, tuple):\n        f, t, left, right = node\n        node = left if row[f] <= t else right\n    return node\n\n\ntree = (0, " + a + ", (1, " + b + ", \"" + names[0] + "\", \"" + names[1] + "\"), \"" + names[2] + "\")\nfor row in [" + rows.map(function (x) { return "(" + x.join(", ") + ")"; }).join(", ") + "]:\n    print(answer(tree, row))", why: "Each question compares one feature with its threshold: at or below goes left, above goes right." }; } }
  } });
})();

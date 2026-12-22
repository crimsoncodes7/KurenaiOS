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
    print(f"k = {k:3}: train {score(X_train, y_train, k):.2f}, "
          f"test {score(X_test, y_test, k):.2f}")`),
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
        centres = np.array([X[group == c].mean(axis=0) if (group == c).any()
                            else centres[c] for c in range(len(centres))])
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
            centres = np.array([X[group == c].mean(axis=0) if (group == c).any()
                                else centres[c] for c in range(k)])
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
        mean = np.float64(mine.sum()) / len(mine)
        print(f"centre {c}: {len(mine)} points, mean {mean}")`),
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
      statement: ["The first line is one or more values of `k`. The later lines are points.", "For each `k`, start with the **first k points** as the centres. Give each point to its nearest centre (the smaller number on a tie), and repeat the two steps until no point changes group; a centre with no points stays where it is.", "Print `k`, the group sizes in order of group number, and the inertia from the final centres to two decimal places, as in the example."],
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

  /* ================================================================
     PB1.9 A neural network: the forward pass
     ================================================================ */
  K.add({ concepts: {
    "ml-layer": { name: "Neurons and layers", lesson: "PB1.9", about: "X @ W + b, shapes, counting parameters" },
    "ml-relu": { name: "Activations", lesson: "PB1.9", about: "the bend between layers, and why it matters" }
  } });

  K.lesson("PB1.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Logistic regression draws one straight boundary. Trees cut only along the features, one at a time.",
        "Some rules bend. *Exactly one of the two switches is on* cannot be split by any single line.",
        "A **neural network** stacks simple pieces until the boundary can take almost any shape. This lesson runs one. The next trains it."
      ] },
      page("Core idea"),
      run("neuron", "one neuron: weigh, add, bend", P`
import numpy as np


def relu(z):
    return np.maximum(0, z)


x = np.array([2.0, 3.0])          # two inputs
w = np.array([1.0, -2.0])         # one weight each
print("score:", x @ w + 1.0)
print("output:", relu(x @ w + 1.0))
print("another input:", relu(np.array([5.0, 1.0]) @ w + 1.0))`),
      { ul: [
        "A **neuron** is a linear model followed by a bend, the **activation**.",
        "**ReLU** is the usual bend: negative scores become 0, and the rest pass unchanged."
      ] },
      { p: "A **layer** is many neurons reading the same inputs. Put their weights side by side, one column a neuron, and one product does them all:" },
      run("layer", "a batch of examples through a layer", P`
import numpy as np

X = np.array([[2.0, 3], [5, 1], [0, 0], [1, 1]])    # 4 examples, 2 inputs
W = np.array([[1.0, 0, -1],
              [-2.0, 1, 1]])                        # 2 inputs, 3 neurons
b = np.array([1.0, 0, 0.5])                         # one a neuron

out = np.maximum(0, X @ W + b)
print(out.shape)
print(out)`),
      text("a small network: 2 inputs, 3 hidden neurons, 2 outputs", P`
   X      @  W1    + b1   -> relu ->   H      @  W2    + b2   ->  scores
(n, 2)     (2, 3)   (3,)             (n, 3)     (3, 2)   (2,)     (n, 2)`),
      page("Rules"),
      { ul: [
        "`W` is **(inputs, outputs)** and `b` is `(outputs,)`. The layer is `X @ W + b`.",
        "The outputs of one layer are the inputs of the next, so the shapes must chain: (2, 3) then (3, 2).",
        "Put a bend after every layer **except the last**.",
        "The last layer gives raw scores. Use them as they are for a quantity, sigmoid for yes or no, softmax for several classes.",
        "Layers between the input and the output are **hidden**. Running data through them all is the **forward pass**."
      ] },
      run("network", "any number of layers, in one loop", P`
import numpy as np


def forward(X, layers):
    for i, (W, b) in enumerate(layers):
        X = X @ W + b
        if i < len(layers) - 1:
            X = np.maximum(0, X)
    return X


rng = np.random.default_rng(0)
sizes = [4, 8, 8, 3]
layers = [(rng.normal(0, 0.5, (a, b)), np.zeros(b)) for a, b in zip(sizes, sizes[1:])]
print([W.shape for W, b in layers])
print("scores:", forward(rng.normal(size=(10, 4)), layers).shape)
print("parameters:", sum(W.size + b.size for W, b in layers))`),
      { ul: [
        "A layer has `inputs * outputs` weights and `outputs` biases.",
        "Here: (4×8 + 8) + (8×8 + 8) + (8×3 + 3) = 40 + 72 + 27 = 139."
      ] },
      page("Variations"),
      { h: "Without the bend, it is one line" },
      run("linear", "two layers squash into one", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(5, 2))
W1, b1 = rng.normal(size=(2, 10)), rng.normal(size=10)
W2, b2 = rng.normal(size=(10, 1)), rng.normal(size=1)

two = (X @ W1 + b1) @ W2 + b2
one = X @ (W1 @ W2) + (b1 @ W2 + b2)
print("same answers:", np.allclose(two, one))
print("weights:", W1.size + W2.size, "against", (W1 @ W2).size)

bent = np.maximum(0, X @ W1 + b1) @ W2 + b2
print("with ReLU:", np.allclose(bent, one))`),
      { ul: [ "Multiply out the brackets and a hundred layers are still one. The bend is what makes depth worth having." ] },
      { h: "Exactly one of two: XOR" },
      run("xor", "weights chosen by hand", P`
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
W1 = np.array([[1, 1], [1, 1]])
b1 = np.array([0, -1])
W2 = np.array([1, -2])

H = np.maximum(0, X @ W1 + b1)
for x, h, out in zip(X, H, H @ W2):
    print(x, "hidden", h, "->", out)`),
      { ul: [
        "The first hidden neuron counts how many are on. The second wakes only when both are.",
        "Count, minus twice *both*: 0, 1, 1, 0. No straight line does that."
      ] },
      { h: "Bends make shapes" },
      run("tent", "three ReLUs draw a tent", P`
import numpy as np


def relu(z):
    return np.maximum(0, z)


x = np.linspace(0, 8, 9)
y = relu(x - 1) - 2 * relu(x - 4) + relu(x - 7)
for a, b in zip(x, y):
    print(f"{a:.0f} " + "#" * int(b))`),
      { ul: [ "Each ReLU adds one corner. With enough corners a curve of any shape can be followed closely." ] },
      { h: "Other bends" },
      run("bends", "ReLU, sigmoid and tanh", P`
import numpy as np

z = np.array([-3.0, -1, 0, 1, 3])
print("relu:   ", np.maximum(0, z))
print("sigmoid:", np.round(1 / (1 + np.exp(-z)), 2))
print("tanh:   ", np.round(np.tanh(z), 2))`),
      { ul: [ "Sigmoid and tanh flatten at both ends, where their slope is almost 0. That makes deep networks slow to train, so hidden layers mostly use ReLU." ] },
      { h: "Several classes at the end" },
      run("softmax", "one row of probabilities an example", P`
import numpy as np


def softmax(S):
    e = np.exp(S - S.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


scores = np.array([[2.0, 1, 0], [0, 0, 3]])
P = softmax(scores)
print(np.round(P, 3))
print("classes:", P.argmax(axis=1), " row sums:", np.round(P.sum(axis=1), 3))`),
      { h: "The other way round" },
      run("other", "books often write W @ x + b", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(6, 2))
W, b = rng.normal(size=(2, 3)), rng.normal(size=3)

ours = X @ W + b                    # W is (inputs, outputs)
theirs = W.T @ X[0] + b             # theirs is (outputs, inputs), one x at a time
print(np.allclose(ours[0], theirs))`),
      { ul: [ "Same numbers, with `W` on its side. PyTorch stores it as (outputs, inputs) too. When shapes confuse you, ask which one you are reading." ] },
      { h: "Starting weights" },
      run("init", "ten layers of 100, three scales", P`
import numpy as np

rng = np.random.default_rng(0)
start = rng.normal(size=(50, 100))
for name, scale in [("0.01", 0.01), ("root of 2/100", np.sqrt(2 / 100)), ("1", 1.0)]:
    X = start
    for _ in range(10):
        X = np.maximum(0, X @ rng.normal(0, scale, (100, 100)))
    print(f"scale {name:<14} spread after ten layers: {X.std():.1g}")`),
      { ul: [
        "Too small, and the signal dies out. Too large, and it blows up.",
        "`sqrt(2 / inputs)` keeps it about level with ReLU. This is **He initialisation**. Biases start at 0."
      ] },
      page("Pitfalls"),
      { h: "A bracket of the wrong kind — SyntaxError" },
      run("pit-bracket", "opened with ( and closed with ]", P`
import numpy as np

sizes = [4, 8, 3]
print(sum(a * b + b for a, b in zip(sizes, sizes[1:]])))`),
      { h: "Layers that do not chain — ValueError" },
      run("pit-chain", "3 come out, 4 are expected", P`
import numpy as np

X = np.ones((5, 2))
H = X @ np.ones((2, 3))
print(H.shape)
print(H @ np.ones((4, 1)))`),
      { h: "Every weight the same" },
      run("pit-same", "eight neurons, one opinion", P`
import numpy as np

X = np.random.default_rng(0).normal(size=(3, 2))
H = np.maximum(0, X @ np.full((2, 8), 0.5))
print("different columns:", len(np.unique(H, axis=1).T))`),
      { ul: [ "They would get equal gradients as well, and stay equal for ever. Start from random weights." ] },
      { h: "Softmax over the wrong numbers" },
      run("pit-axis", "the whole table adds to 1", P`
import numpy as np

S = np.array([[2.0, 1, 0], [0, 0, 3]])
P = np.exp(S) / np.exp(S).sum()           # no axis
print("row sums:", np.round(P.sum(axis=1), 2))`),
      { h: "A bend on the last layer" },
      run("pit-last", "it can never say minus two", P`
import numpy as np

scores = np.array([3.0, -2.0, 0.5])
print("raw: ", scores)
print("relu:", np.maximum(0, scores))`),
      page("Connections"),
      { ul: [
        "**Back:** PB1.5 — one neuron with a sigmoid *is* logistic regression. PB1.2 for the shapes.",
        "**Maths:** a layer is a matrix transformation and a shift. Without bends, the composite of two is just another one.",
        "**Computer Science:** XOR is the gate from logic. The first networks, with one layer, could not learn it.",
        "**Next:** PB1.10 finds the weights instead of setting them by hand."
      ] },
      page("Good practice"),
      { ul: [
        "Write the shapes under the formula before the code.",
        "Run a batch of two or three rows first, and check the output's shape.",
        "Count the parameters. Many more than you have examples means overfitting is likely.",
        "Start small: one hidden layer of 16 solves more than you would expect."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *One layer* and *Run the network*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["a layer", "`X @ W + b`, W is (inputs, outputs)"],
        ["ReLU", "`np.maximum(0, z)`"],
        ["parameters of a layer", "`inputs * outputs + outputs`"],
        ["softmax by row", "`e / e.sum(axis=1, keepdims=True)`"],
        ["starting weights", "`rng.normal(0, np.sqrt(2 / inputs), (inputs, outputs))`"],
        ["starting biases", "`np.zeros(outputs)`"],
        ["the last layer", "no ReLU"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
x = np.array([1.0, 2.0])
W = np.array([[1.0, -1], [1, -1]])
print(np.maximum(0, x @ W + 1))`, why: "The scores are 3 + 1 and -3 + 1. ReLU turns the -2 into 0.", concepts: ["ml-relu", "ml-layer"] },
        { id: "p2", src: P`
import numpy as np
X = np.zeros((32, 10))
H = X @ np.zeros((10, 64))
print((H @ np.zeros((64, 5))).shape)`, why: "The middle sizes match and vanish; 32 examples and 5 outputs are left.", concepts: ["ml-layer"] },
        { id: "p3", src: P`
sizes = [3, 5, 2]
print(sum(a * b + b for a, b in zip(sizes, sizes[1:])))`, why: "15 weights and 5 biases, then 10 weights and 2 biases.", concepts: ["ml-layer"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap with the bend: no output below 0.", src: "import numpy as np\n\nz = np.array([-2.0, 0.5, 3.0])\nprint(np.@@(0, z))", out: "[0.  0.5 3. ]", answer: "maximum", concepts: ["ml-relu"] } ],
      bug: [ { id: "b1", q: "It should print [1. 1.]: each row's probabilities add to 1.", src: "import numpy as np\n\nS = np.array([[1.0, 2.0], [3.0, 1.0]])\ne = np.exp(S)\nP = e / e.sum(axis=0, keepdims=True)\nprint(np.round(P.sum(axis=1), 3))", out: "[1. 1.]", fixedText: "prints [1. 1.]", why: "Each example is a row, so add across it: `axis=1`.", concepts: ["ml-layer"] } ]
    },
    flashcards: [
      ["What does one neuron do?", "A weighted sum of its inputs plus a bias, then an activation."],
      ["A layer in one line?", "`X @ W + b`, with `W` (inputs, outputs)."],
      ["ReLU?", "`max(0, z)`: negatives become 0."],
      ["What are two layers with no activation between them?", "One linear layer."],
      ["How many parameters has a layer from 10 to 20?", "10 × 20 weights + 20 biases = 220."],
      ["Which layer gets no ReLU?", "The last: its raw scores go to softmax, sigmoid or straight out."],
      ["Why not start every weight at the same value?", "All the neurons in a layer would stay identical."]
    ],
    quiz: [
      { q: "A network has five layers and no activations. It can learn…", opts: ["any shape at all", "XOR, but only after far more steps", "nothing", "only what one linear layer can"], ans: 3, why: "The product of the five matrices is one matrix." },
      { q: "The input is (64, 20) and the layer has 50 neurons. `W` is…", opts: ["(20, 50)", "(64, 50)", "(50, 64)", "(64, 20, 50)"], ans: 0, why: "Inputs by outputs. The batch size is not part of the weights." },
      { q: "A deep ReLU network, 100 neurons a layer, starts with random weights of spread 0.01. The signal…", opts: ["grows without limit", "stays level, whatever the depth", "shrinks towards 0", "turns negative"], ans: 2, why: "Each layer makes it smaller, and the shrinking multiplies." },
      { q: "The last layer of a model that predicts temperature in °C has a ReLU. The trouble is…", opts: ["it is too slow", "it cannot output anything below 0", "it needs softmax as well, to add up to 1", "nothing"], ans: 1, why: "And where the score is negative its slope is 0, so it cannot learn its way out." }
    ]
  });

  K.add({ tasks: {
    "PB1.9-layer": { lesson: "PB1.9", title: "One layer", tier: "warm-up", minutes: 12, concepts: ["ml-layer", "ml-relu"], requires: ["ml-matrix"],
      statement: ["The first line is `d`, the number of inputs. The next `d` lines are the weight matrix `W`, one row an input and one column a neuron. Then comes one line of biases. The lines after it are examples.", "Print the layer's output for each example, after ReLU, to one decimal place and split by spaces: a score below 0 prints as `0.0`. Then print `silent N`: how many neurons gave 0 for **every** example."],
      starter: "import sys\n\nimport numpy as np\n\nd = int(input())\nW = np.array([input().split() for _ in range(d)], dtype=float)\nb = np.array(input().split(), dtype=float)\nX = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "2\n1 0 -1\n-2 1 -1\n1 0 0.5\n2 3\n5 1", out: "0.0 3.0 0.0\n4.0 1.0 0.0\nsilent 1" }],
      hidden: [{ stdin: "1\n1 -1\n0 0\n3\n-3", out: "3.0 0.0\n0.0 3.0\nsilent 0" }, { stdin: "3\n1\n1\n1\n-10\n1 2 3\n0 0 1", out: "0.0\n0.0\nsilent 1" }],
      hints: ["H = np.maximum(0, X @ W + b)", "Loop over the rows of H, and join f\"{v:.1f}\" for each value.", "(H == 0).all(axis=0) has one True or False a neuron."],
      answer: P`
import sys

import numpy as np

d = int(input())
W = np.array([input().split() for _ in range(d)], dtype=float)
b = np.array(input().split(), dtype=float)
X = np.array([line.split() for line in sys.stdin], dtype=float)
H = np.maximum(0, X @ W + b)
for row in H:
    print(" ".join(f"{v:.1f}" for v in row))
print("silent", (H == 0).all(axis=0).sum())` },
    "PB1.9-network": { lesson: "PB1.9", title: "Run the network", tier: "core", minutes: 20, concepts: ["ml-layer", "ml-relu"], requires: ["py-json", "ml-sigmoid"],
      statement: ["The first line is a network as JSON: a list of layers, each `{\"W\": ..., \"b\": ...}`, with `W` as (inputs, outputs). The later lines are examples.", "Run every example through it: ReLU after each layer but the last, and softmax at the end.", "Print `parameters N`. Then for each example print its class (the smaller number on a tie) and that class's probability, to three decimal places."],
      starter: "import json\nimport sys\n\nimport numpy as np\n\nlayers = [(np.array(l[\"W\"], dtype=float), np.array(l[\"b\"], dtype=float)) for l in json.loads(input())]\nX = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "[{\"W\": [[1, 1], [1, 1]], \"b\": [0, -1]}, {\"W\": [[0, 2], [0, -4]], \"b\": [1, 0]}]\n0 0\n0 1\n1 1", out: "parameters 12\n0 0.731\n1 0.731\n0 0.731" }],
      hidden: [{ stdin: "[{\"W\": [[1, 0, -1]], \"b\": [0, 0.5, 0]}]\n2\n-3\n0", out: "parameters 6\n0 0.806\n2 0.922\n1 0.452" }, { stdin: "[{\"W\": [[1]], \"b\": [0]}, {\"W\": [[-1]], \"b\": [1]}, {\"W\": [[1, -1]], \"b\": [0, 0]}]\n3\n0.5\n-900", out: "parameters 8\n0 0.500\n0 0.731\n0 0.881" }],
      hints: ["enumerate(layers) tells you which layer you are on; the last is len(layers) - 1.", "Take away each row's largest score before np.exp, and use keepdims=True so the shapes fit.", "W.size + b.size for each layer; P.argmax(axis=1) and P.max(axis=1) for each row."],
      answer: P`
import json
import sys

import numpy as np

layers = [(np.array(l["W"], dtype=float), np.array(l["b"], dtype=float)) for l in json.loads(input())]
X = np.array([line.split() for line in sys.stdin], dtype=float)
for i, (W, b) in enumerate(layers):
    X = X @ W + b
    if i < len(layers) - 1:
        X = np.maximum(0, X)
e = np.exp(X - X.max(axis=1, keepdims=True))
P = e / e.sum(axis=1, keepdims=True)
print("parameters", sum(W.size + b.size for W, b in layers))
for row in P:
    print(row.argmax(), f"{row.max():.3f}")` }
  } });

  K.add({ cards: {
    "pb19-count": { lesson: "PB1.9", kind: "predict", concepts: ["ml-layer"], vary: function (r) {
      var s = [2 + r(8), pick(r, [4, 5, 8, 10]), 1 + r(4)], n = pick(r, [16, 32, 50]);
      return { prompt: "What does this print?", src: "import numpy as np\n\nW1, b1 = np.zeros((" + s[0] + ", " + s[1] + ")), np.zeros(" + s[1] + ")\nW2, b2 = np.zeros((" + s[1] + ", " + s[2] + ")), np.zeros(" + s[2] + ")\nX = np.zeros((" + n + ", " + s[0] + "))\nprint((np.maximum(0, X @ W1 + b1) @ W2 + b2).shape)\nprint(W1.size + b1.size + W2.size + b2.size)", why: "One row an example, one column an output. Each layer has inputs × outputs weights and one bias an output." }; } },
    "pb19-relu": { lesson: "PB1.9", kind: "write", concepts: ["ml-relu", "ml-layer"], vary: function (r) {
      var one = function () { var x = some(r, 2, -3, 5), w = some(r, 4, -3, 3), b = some(r, 2, -2, 4), z = [x[0] * w[0] + x[1] * w[2] + b[0], x[0] * w[1] + x[1] * w[3] + b[1]];
        return { stdin: x.join(" ") + "\n" + w.slice(0, 2).join(" ") + "\n" + w.slice(2).join(" ") + "\n" + b.join(" "), out: z.map(function (v) { return String(Math.max(0, v)); }).join(" ") }; };
      return { prompt: "The lines are an example, the two rows of `W` (inputs, outputs), and `b`. Print the layer's two outputs after ReLU, split by a space.", starter: "import numpy as np\n\nx = np.array(input().split(), dtype=int)\nW = np.array([input().split(), input().split()], dtype=int)\nb = np.array(input().split(), dtype=int)\n",
        cases: [one(), one(), { stdin: "1 1\n1 -1\n1 -1\n0 0", out: "2 0" }], answer: "import numpy as np\n\nx = np.array(input().split(), dtype=int)\nW = np.array([input().split(), input().split()], dtype=int)\nb = np.array(input().split(), dtype=int)\nprint(*np.maximum(0, x @ W + b))" }; } }
  } });

  /* ================================================================
     PB1.10 Backpropagation
     ================================================================ */
  /* the lesson's own network, saved beside the later listings as net.py */
  var NET = P`
import numpy as np


def start(rng, inputs, hidden):
    W1 = rng.normal(0, np.sqrt(2 / inputs), (inputs, hidden))
    W2 = rng.normal(0, np.sqrt(2 / hidden), (hidden, 1))
    return [W1, np.zeros(hidden), W2, np.zeros(1)]


def forward(X, params):
    W1, b1, W2, b2 = params
    Z = X @ W1 + b1                       # (n, hidden)
    H = np.maximum(0, Z)                  # (n, hidden)
    p = 1 / (1 + np.exp(-(H @ W2 + b2)))  # (n, 1)
    return Z, H, p


def loss(X, y, params):
    p = np.clip(forward(X, params)[2], 1e-12, 1 - 1e-12)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()


def backward(X, y, params):
    W1, b1, W2, b2 = params
    Z, H, p = forward(X, params)
    dS = (p - y) / len(X)                 # (n, 1)       the score
    dW2 = H.T @ dS                        # (hidden, 1)
    db2 = dS.sum(axis=0)                  # (1,)
    dH = dS @ W2.T                        # (n, hidden)  back through W2
    dZ = dH * (Z > 0)                     # (n, hidden)  back through ReLU
    dW1 = X.T @ dZ                        # (inputs, hidden)
    db1 = dZ.sum(axis=0)                  # (hidden,)
    return [dW1, db1, dW2, db2]
`;

  K.add({ concepts: {
    "ml-chain": { name: "The chain rule, step by step", lesson: "PB1.10", about: "multiply the slopes on the way back" },
    "ml-backprop": { name: "Backpropagation", lesson: "PB1.10", about: "every layer's gradients, checked, then training" }
  } });

  K.lesson("PB1.10", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Gradient descent needs the slope of the loss for **every** weight.",
        "Nudging each weight in turn would need two runs of the network a weight. With a million weights, one step would take two million runs.",
        "**Backpropagation** finds all of them in one pass forward and one pass back. It is the chain rule, with the work arranged so that nothing is done twice."
      ] },
      page("Core idea"),
      { ul: [
        "Break the sum into small steps, and keep the result of each.",
        "Start at the loss. Go back one step at a time.",
        "At each step, multiply by that step's own slope."
      ] },
      run("chain", "two steps forward, two steps back", P`
x, y, w = 3.0, 10.0, 2.0

z = w * x                  # step 1
loss = (z - y) ** 2        # step 2
print("z =", z, " loss =", loss)

dz = 2 * (z - y)           # how the loss changes with z
dw = dz * x                # z changes by x for each unit of w
print("dz =", dz, " dw =", dw)

h = 1e-6
nudged = (((w + h) * x - y) ** 2 - ((w - h) * x - y) ** 2) / (2 * h)
print("by nudging:", round(nudged, 3))`),
      text("forward along the top, back along the bottom", P`
 w = 2 --( * 3 )--> z = 6 --( (z - 10)² )--> loss = 16
dw = -24 <--( * 3 )-- dz = -8 <--( 2(z - 10) )-- 1`),
      { ul: [ "`dz` is short for *the slope of the loss with respect to z*. Every `d` name in this lesson means that." ] },
      page("Rules"),
      { ul: [
        "A gradient has **the same shape** as the thing it belongs to. `dW` is shaped like `W`.",
        "Through `out = A @ W`: `dW = A.T @ d_out`, and `dA = d_out @ W.T`.",
        "Through `+ b`: `db = d_out.sum(axis=0)`, because every row used the same `b`.",
        "Through ReLU: keep the slope where the score was above 0, and make it 0 elsewhere.",
        "Through sigmoid with cross-entropy together: `(p - y) / n`, as in PB1.5.",
        "Work out every gradient first. Change the weights after."
      ] },
      run("shapes", "one hidden layer, both ways", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(5, 2))
y = np.array([[1.0], [0], [1], [0], [1]])
W1, b1 = rng.normal(size=(2, 4)), np.zeros(4)
W2, b2 = rng.normal(size=(4, 1)), np.zeros(1)

Z = X @ W1 + b1                          # forward
H = np.maximum(0, Z)
p = 1 / (1 + np.exp(-(H @ W2 + b2)))

dS = (p - y) / len(X)                    # back
dW2, db2 = H.T @ dS, dS.sum(axis=0)
dH = dS @ W2.T
dZ = dH * (Z > 0)
dW1, db1 = X.T @ dZ, dZ.sum(axis=0)

for name, a, d in [("W1", W1, dW1), ("b1", b1, db1), ("W2", W2, dW2), ("b2", b2, db2)]:
    print(name, a.shape, d.shape)`),
      { ul: [ "The shapes nearly write the code. `dW2` must be (4, 1), and `H.T @ dS` is the only product of (5, 4) and (5, 1) that gives it." ] },
      page("Variations"),
      { h: "Check it before you trust it" },
      run("check", "`net.py` holds the same steps as functions", P`
import numpy as np

from net import backward, loss, start

rng = np.random.default_rng(0)
X = rng.normal(size=(20, 3))
y = rng.integers(0, 2, (20, 1))
params = start(rng, 3, 5)
grads = backward(X, y, params)

h = 1e-5
for name, a, d in zip(["W1", "b1", "W2", "b2"], params, grads):
    measured = np.zeros(a.shape)
    for i in np.ndindex(a.shape):
        old = a[i]
        a[i] = old + h
        up = loss(X, y, params)
        a[i] = old - h
        down = loss(X, y, params)
        a[i] = old
        measured[i] = (up - down) / (2 * h)
    print(name, "agrees:", np.abs(measured - d).max() < 1e-7)`, "", { "net.py": NET }),
      { ul: [ "`np.ndindex` gives every position in the array. Each entry is nudged up, then down, then put back." ] },
      { h: "Learning XOR" },
      run("xor", "no weights set by hand this time", P`
import numpy as np

from net import backward, forward, loss, start

X = np.array([[0.0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])
params = start(np.random.default_rng(1), 2, 8)

for step in range(2001):
    if step in (0, 100, 500, 2000):
        print(f"step {step:4}: loss {loss(X, y, params):.3f}")
    for a, d in zip(params, backward(X, y, params)):
        a -= 0.5 * d
print("answers:", np.round(forward(X, params)[2].ravel(), 2))`, "", { "net.py": NET }),
      { h: "Two moons" },
      run("moons", "a learning curve in numbers, and the boundary", P`
import numpy as np

from net import backward, forward, loss, start


def moons(rng, n):
    y = np.arange(n) % 2
    t = rng.uniform(0, np.pi, n)
    a = np.where(y == 0, np.cos(t), 1 - np.cos(t))
    b = np.where(y == 0, np.sin(t), 0.5 - np.sin(t))
    return np.column_stack([a, b]) + rng.normal(0, 0.15, (n, 2)), y.reshape(-1, 1)


rng = np.random.default_rng(0)
X, y = moons(rng, 200)
X_test, y_test = moons(rng, 200)
params = start(rng, 2, 16)

for step in range(2001):
    if step in (0, 100, 500, 2000):
        right = ((forward(X_test, params)[2] >= 0.5) == y_test).mean()
        print(f"step {step:4}: train loss {loss(X, y, params):.2f}, "
              f"test loss {loss(X_test, y_test, params):.2f}, "
              f"test accuracy {right:.2f}")
    for a, d in zip(params, backward(X, y, params)):
        a -= 0.5 * d

for b in np.linspace(1.2, -0.7, 9):
    row = np.column_stack([np.linspace(-1.2, 2.2, 40), np.full(40, b)])
    print("".join(".#"[int(v)] for v in forward(row, params)[2].ravel() >= 0.5))`, "", { "net.py": NET }),
      { ul: [
        "The two groups curl round each other, and the boundary has learnt to curl between them.",
        "Watch both losses. If the training loss falls while the test loss climbs, the network has begun to memorise: stop there."
      ] },
      { h: "Several classes" },
      run("softmax", "softmax and cross-entropy: the same simple slope", P`
import numpy as np

S = np.array([[2.0, 1.0, 0.0], [0.0, 0.5, 0.2]])
y = np.array([0, 2])


def loss(S):
    e = np.exp(S - S.max(axis=1, keepdims=True))
    P = e / e.sum(axis=1, keepdims=True)
    return -np.log(P[np.arange(2), y]).mean(), P


dS = (loss(S)[1] - np.eye(3)[y]) / 2          # (p - one-hot) / n
print(np.round(dS, 3))
nudge = np.zeros((2, 3))
nudge[1, 2] = 1e-5
slope = (loss(S + nudge)[0] - loss(S - nudge)[0]) / 2e-5
print("one of them, by nudging:", round(slope, 3))`),
      page("Under the hood"),
      { ul: [
        "The pass back costs about as much as one or two passes forward, however many weights there are.",
        "The price is memory: `Z` and `H` are kept until the pass back has used them.",
        "Libraries record each step as you do it and run this for you. That is **autograd**, in PB2.5."
      ] },
      page("Pitfalls"),
      { h: "Two statements on one line — SyntaxError" },
      run("pit-line", "they need a line each", P`
import numpy as np

dS = np.ones((4, 1))
db2 = dS.sum(axis=0) dH = dS @ np.ones((1, 3))
print(db2)`),
      { h: "The bias gradient is not summed — ValueError" },
      run("pit-axis", "one slope a row, where one in all is needed", P`
import numpy as np

b = np.zeros(3)
dZ = np.ones((5, 3))
b -= 0.1 * dZ.sum(axis=0)
print(b)
b -= 0.1 * dZ`),
      { h: "No bend, no XOR" },
      run("pit-linear", "stuck at the loss of a coin toss", P`
import numpy as np

X = np.array([[0.0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])
rng = np.random.default_rng(1)
W1, W2 = rng.normal(size=(2, 8)), rng.normal(size=(8, 1))
b = np.zeros(1)
for step in range(2000):
    H = X @ W1                               # no ReLU
    p = 1 / (1 + np.exp(-(H @ W2 + b)))
    dS = (p - y) / 4
    dW1, dW2 = X.T @ (dS @ W2.T), H.T @ dS
    W1 -= 0.5 * dW1
    W2 -= 0.5 * dW2
    b -= 0.5 * dS.sum(axis=0)
print("answers:", np.round(p.ravel(), 2))`),
      { h: "Forgetting to zero" },
      run("pit-zero", "old slopes are added to the new ones", P`
def walk(zero):
    w, dw = 0.0, 0.0
    for step in range(20):
        if zero:
            dw = 0.0
        dw += 2 * (w - 3)
        w -= 0.1 * dw
    return round(w, 2)


print("zeroed each step:", walk(True))
print("never zeroed:    ", walk(False))`),
      { ul: [ "Code that adds gradients up must clear them before each step. PyTorch adds, so there you will meet this one again." ] },
      { h: "ReLU left out of the pass back" },
      run("pit-gate", "silent neurons are given a slope", P`
import numpy as np

Z = np.array([[1.5, -0.5, 2.0]])
dH = np.array([[0.2, 0.4, -0.1]])
print("wrong:", dH)
print("right:", dH * (Z > 0))`),
      page("Connections"),
      { ul: [
        "**Back:** PB1.4 for the loop and the check, PB1.5 for `p - y`, PB1.9 for the shapes.",
        "**Maths:** the chain rule, `dy/dx = dy/du × du/dx`, used once for each step.",
        "**Computer Science:** keeping each result so it is never worked out twice is dynamic programming.",
        "**Next:** PB2.1 turns to real data, and PB2.5 to a library that writes the pass back for you."
      ] },
      page("Good practice"),
      { ul: [
        "Check the gradients once, on a tiny network, before any long run.",
        "Check the first loss: about 0.69 for a yes or no, if the scores start near 0.",
        "Then try to learn four or five rows perfectly. If it cannot, there is a bug.",
        "Print the training and the test loss together."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Back through three steps* and *Train the network*." ] },
      page("Quick reference"),
      { table: { head: ["Going forward", "Going back"], rows: [
        ["`p = sigmoid(S)`, cross-entropy", "`dS = (p - y) / n`"],
        ["`P = softmax(S)`, cross-entropy", "`dS = (P - one_hot) / n`"],
        ["`S = H @ W + b`", "`dW = H.T @ dS`"],
        ["", "`db = dS.sum(axis=0)`"],
        ["", "`dH = dS @ W.T`"],
        ["`H = np.maximum(0, Z)`", "`dZ = dH * (Z > 0)`"],
        ["a check", "`(loss(w + h) - loss(w - h)) / (2 * h)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
x, w, b, y = 2.0, 3.0, 1.0, 5.0
z = w * x + b
dz = 2 * (z - y)
print(z, dz, dz * x, dz)`, why: "z is 7, so dz is 4. The slope for w is dz times x; for b it is dz itself.", concepts: ["ml-chain"] },
        { id: "p2", src: P`
import numpy as np
Z = np.array([[2.0, -1.0], [-3.0, 4.0]])
dH = np.ones((2, 2))
print(dH * (Z > 0))`, why: "The slope passes only where the score was above 0.", concepts: ["ml-backprop"] },
        { id: "p3", src: P`
import numpy as np
H = np.ones((10, 4))
dS = np.ones((10, 3))
print((H.T @ dS).shape, dS.sum(axis=0).shape)`, why: "The same shapes as W, (4, 3), and b, (3,).", concepts: ["ml-backprop"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to carry the slope back through the layer to its inputs.", src: "import numpy as np\n\nW = np.array([[1.0, 2.0], [0.0, 1.0], [3.0, 0.0]])   # 3 inputs, 2 outputs\ndS = np.array([[1.0, -1.0]])\nprint(dS @ @@)", out: "[[-1. -1.  3.]]", answer: "W.T", concepts: ["ml-backprop"] } ],
      bug: [ { id: "b1", q: "It should print 8.0, the slope of the loss for w1.", src: "x, w1, w2, y = 2.0, 3.0, 1.0, 4.0\nh = w1 * x\nout = w2 * h\ndout = 2 * (out - y)\ndh = dout * w2\ndw1 = dh * h\nprint(dw1)", out: "8.0", fixedText: "prints 8.0", why: "h = w1 * x, so h changes by x for each unit of w1: `dw1 = dh * x`.", concepts: ["ml-chain"] } ]
    },
    flashcards: [
      ["What does backpropagation compute?", "The slope of the loss for every weight, in one pass back."],
      ["What shape is `dW`?", "The same shape as `W`."],
      ["`S = H @ W`. What is `dW`?", "`H.T @ dS`"],
      ["How do you send the slope back past `S = H @ W` to the layer before?", "`dH = dS @ W.T`"],
      ["How does a slope go back through ReLU?", "It passes where the score was above 0, and becomes 0 elsewhere."],
      ["Why is `db` a sum over the rows?", "Every row used the same bias, so their slopes add up."],
      ["How do you test a pass back?", "Nudge each weight on a tiny network and compare."]
    ],
    quiz: [
      { q: "Why not find every gradient by nudging?", opts: ["It gives the wrong sign", "It works only for a network with a single layer", "It takes two runs a weight", "It needs labels"], ans: 2, why: "It is right, and hopeless for a million weights." },
      { q: "`Z` is negative for one neuron on every row. Its weights in this step…", opts: ["do not change", "change the most, to bring it back above 0", "become 0", "turn negative"], ans: 0, why: "ReLU's slope there is 0, so no slope reaches them." },
      { q: "XOR training is stuck at a loss of 0.693. Look first for…", opts: ["too many hidden neurons for four rows", "a missing activation", "a seed that is not 0", "too few rows"], ans: 1, why: "0.693 is a coin toss: without a bend the network is one line." },
      { q: "`X` is (50, 8) and `dZ` is (50, 32). `dW1` is…", opts: ["`X @ dZ`, (50, 32)", "`dZ.T @ X`, which is (32, 8), like W1", "`X * dZ`, (50, 8)", "`X.T @ dZ`, (8, 32)"], ans: 3, why: "Inputs by outputs, the shape of `W1`." }
    ]
  });

  K.add({ tasks: {
    "PB1.10-chain": { lesson: "PB1.10", title: "Back through three steps", tier: "warm-up", minutes: 15, concepts: ["ml-chain"], requires: ["ml-relu", "ml-gradient"],
      statement: ["A network with one neuron a layer: `z = w1 * x + b1`, `h = relu(z)`, `out = w2 * h + b2`, and the loss is `(out - y) ** 2`.", "One line gives `x y w1 b1 w2 b2`. Print `loss`, `dw2`, `db2`, `dw1` and `db1`, one a line, each name with its value to two decimal places.", "Take the slope of ReLU at 0 as 0."],
      starter: "x, y, w1, b1, w2, b2 = map(float, input().split())\n",
      examples: [{ stdin: "2 7 1 1 3 -1", out: "loss 1.00\ndw2 6.00\ndb2 2.00\ndw1 12.00\ndb1 6.00" }],
      hidden: [{ stdin: "3 1 -1 0.5 2 2", out: "loss 1.00\ndw2 0.00\ndb2 2.00\ndw1 0.00\ndb1 0.00" }, { stdin: "0.5 4 2 1 -1.5 0", out: "loss 49.00\ndw2 -28.00\ndb2 -14.00\ndw1 10.50\ndb1 21.00" }],
      hints: ["dout = 2 * (out - y) is the first step back. db2 is the same number.", "dw2 = dout * h, and dh = dout * w2.", "dz = dh if z > 0, else 0.0; then dw1 = dz * x and db1 = dz."],
      answer: P`
x, y, w1, b1, w2, b2 = map(float, input().split())
z = w1 * x + b1
h = max(0.0, z)
out = w2 * h + b2
dout = 2 * (out - y)
dh = dout * w2
dz = dh if z > 0 else 0.0
for name, value in [("loss", (out - y) ** 2), ("dw2", dout * h), ("db2", dout), ("dw1", dz * x), ("db1", dz)]:
    print(f"{name} {value:.2f}")` },
    "PB1.10-train": { lesson: "PB1.10", title: "Train the network", tier: "core", minutes: 30, concepts: ["ml-backprop", "ml-chain"], requires: ["ml-layer", "ml-entropy", "ml-descent", "py-json"],
      statement: ["The first line is the starting weights as JSON, with keys `W1`, `b1`, `W2` and `b2`. The second is a learning rate and a number of steps. Each later line is one example: its features, then its label, 0 or 1.", "The network is `sigmoid(relu(X @ W1 + b1) @ W2 + b2)`, and the loss is the mean cross-entropy. Train with every example in each step.", "Print `start L` and `end L`, the loss before and after to three decimal places, then the answers (1 if the probability is at least 0.5) split by spaces."],
      starter: "import json\nimport sys\n\nimport numpy as np\n\nstart = json.loads(input())\nW1, b1, W2, b2 = [np.array(start[k], dtype=float) for k in (\"W1\", \"b1\", \"W2\", \"b2\")]\nrate, steps = input().split()\nrate, steps = float(rate), int(steps)\nrows = np.array([line.split() for line in sys.stdin], dtype=float)\nX, y = rows[:, :-1], rows[:, -1:]          # y is (n, 1)\n",
      examples: [{ stdin: "{\"W1\": [[1, -1, 0.5], [-1, 1, 0.5]], \"b1\": [0, 0, 0], \"W2\": [[0.5], [0.4], [-0.3]], \"b2\": [0]}\n0.5 500\n0 0 0\n0 1 1\n1 0 1\n1 1 0", out: "start 0.589\nend 0.007\n0 1 1 0" }],
      hidden: [{ stdin: "{\"W1\": [[1, -1]], \"b1\": [0, 0], \"W2\": [[0.1], [0.2]], \"b2\": [0.3]}\n0.2 1\n-2 1\n0.5 0\n3 1", out: "start 0.575\nend 0.552\n1 1 1" }, { stdin: "{\"W1\": [[1, -1]], \"b1\": [0, 0], \"W2\": [[0.1], [0.2]], \"b2\": [0]}\n0.3 200\n-2 1\n0.2 0\n3 1\n-0.3 0", out: "start 0.624\nend 0.024\n1 0 1 0" }],
      hints: ["Forward: Z = X @ W1 + b1, H = np.maximum(0, Z), p = sigmoid(H @ W2 + b2). Keep all three.", "Back: dS = (p - y) / len(X), then dW2, db2, dH = dS @ W2.T, dZ = dH * (Z > 0), dW1, db1.", "Work out all four gradients before you change any weight, and clip p inside the loss only."],
      answer: P`
import json
import sys

import numpy as np

start = json.loads(input())
W1, b1, W2, b2 = [np.array(start[k], dtype=float) for k in ("W1", "b1", "W2", "b2")]
rate, steps = input().split()
rate, steps = float(rate), int(steps)
rows = np.array([line.split() for line in sys.stdin], dtype=float)
X, y = rows[:, :-1], rows[:, -1:]          # y is (n, 1)


def forward():
    Z = X @ W1 + b1
    H = np.maximum(0, Z)
    return Z, H, 1 / (1 + np.exp(-(H @ W2 + b2)))


def loss():
    p = np.clip(forward()[2], 1e-12, 1 - 1e-12)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()


print(f"start {loss():.3f}")
for _ in range(steps):
    Z, H, p = forward()
    dS = (p - y) / len(X)
    dW2, db2 = H.T @ dS, dS.sum(axis=0)
    dZ = (dS @ W2.T) * (Z > 0)
    dW1, db1 = X.T @ dZ, dZ.sum(axis=0)
    for a, d in [(W1, dW1), (b1, db1), (W2, dW2), (b2, db2)]:
        a -= rate * d
print(f"end {loss():.3f}")
print(*(forward()[2].ravel() >= 0.5).astype(int))` }
  } });

  K.add({ cards: {
    "pb110-chain": { lesson: "PB1.10", kind: "predict", concepts: ["ml-chain"], vary: function (r) {
      var x = 1 + r(5), w = pick(r, [-2, -1, 1, 2, 3]), v = pick(r, [-2, 2, 3]), y = w * x * v + pick(r, [-3, -2, -1, 1, 2]);
      return { prompt: "What does this print?", src: "x, y = " + x + ", " + y + "\nw, v = " + w + ", " + v + "\nz = w * x\nout = v * z\ndout = 2 * (out - y)\ndv = dout * z\ndw = dout * v * x\nprint(out, dout)\nprint(dv, dw)", why: "Start with the slope at the output. Going back to v multiplies it by z; going back to w multiplies it by v, then by x." }; } },
    "pb110-shapes": { lesson: "PB1.10", kind: "predict", concepts: ["ml-backprop"], vary: function (r) {
      var n = 10 * (1 + r(9)), i = 2 + r(7), o = i + 1 + r(8);
      return { prompt: "`S = H @ W + b`, and `dS` is the slope for `S`. What does this print?", src: "import numpy as np\n\nH = np.zeros((" + n + ", " + i + "))\nW = np.zeros((" + i + ", " + o + "))\ndS = np.zeros((" + n + ", " + o + "))\nprint((H.T @ dS).shape)\nprint((dS @ W.T).shape)\nprint(dS.sum(axis=0).shape)", why: "The gradients for W, H and b: each has the shape of the thing it belongs to." }; } },
    "pb110-back": { lesson: "PB1.10", kind: "write", concepts: ["ml-backprop"], vary: function (r) {
      var one = function () { var z = [], d = [], i; for (i = 0; i < 4; i++) { z.push(pick(r, [-3, -2, -1, 1, 2, 3])); d.push(1 + r(5)); } z[r(4)] = -1; z[r(4)] = 2;
        var x = 2 + r(4), g = z.map(function (v, k) { return v > 0 ? d[k] : 0; });
        return { stdin: x + "\n" + z.join(" ") + "\n" + d.join(" "), out: g.join(" ") + "\n" + g.map(function (v) { return v * x; }).join(" ") }; };
      return { prompt: "A layer had one input `x`, scores `z = x * W + b`, and `h = relu(z)`. The lines are `x`, `z`, and `dh`, the slope of the loss for each `h`. Print the slope for each score, then the slope for each weight, split by spaces.", starter: "import numpy as np\n\nx = int(input())\nz = np.array(input().split(), dtype=int)\ndh = np.array(input().split(), dtype=int)\n",
        cases: [one(), one()], answer: "import numpy as np\n\nx = int(input())\nz = np.array(input().split(), dtype=int)\ndh = np.array(input().split(), dtype=int)\ndz = dh * (z > 0)\nprint(*dz)\nprint(*(dz * x))" }; } }
  } });
})();

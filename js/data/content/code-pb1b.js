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
})();

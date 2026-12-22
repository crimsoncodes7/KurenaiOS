/* Kurenai OS — data/content/code-pb1a.js
   Code · the Python path, the machine-learning track, part PB1 "Machine
   learning from scratch", lessons PB1.1–PB1.5 (docs/python-plan.md).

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
     PB1.1 Learning from data
     ================================================================ */
  K.add({ concepts: {
    "ml-data": { name: "Features, labels and a split", lesson: "PB1.1", about: "what goes in, what comes out, what is held back" },
    "ml-baseline": { name: "Scores and baselines", lesson: "PB1.1", about: "accuracy, MAE, and the score to beat" }
  } });

  K.lesson("PB1.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Some rules are easy to write: a mark of 40 or more is a pass.",
        "Some are not. Which messages are spam? How long will this journey take? You could write `if` after `if`, and guess every number in them.",
        "**Machine learning** turns it round. You give the program examples with their answers, and it finds the numbers itself."
      ] },
      text("two ways to get a rule", P`
written by hand     you + a guess        ->  rule
learnt              examples + answers   ->  rule`),
      page("Core idea"),
      run("learnt", "guess a limit, then learn one", P`
import numpy as np

# made-up data: hours revised, and who passed
hours = np.array([1, 2, 3, 4, 5, 6, 7, 8])
passed = np.array([0, 0, 0, 1, 0, 1, 1, 1])


def accuracy(limit):
    guess = hours >= limit
    return (guess == passed).mean()


print("my guess, 7:", accuracy(7))
best = max(range(1, 9), key=accuracy)
print("learnt:", best, accuracy(best))`),
      { ul: [
        "The rule has one number in it, the limit. That number is a **parameter**.",
        "**Training** is trying to find the parameters that do best on the examples. Here we tried all eight.",
        "The learnt rule still gets one person wrong. Real data rarely fits a rule perfectly."
      ] },
      { h: "The words" },
      { table: { head: ["Word", "Means", "Here"], rows: [
        ["feature", "something you know about each example", "hours revised"],
        ["label (or target)", "the answer you want to predict", "passed or not"],
        ["model", "a function from features to a prediction", "`hours >= limit`"],
        ["parameter", "a number in the model that training sets", "`limit`"],
        ["regression", "the label is a quantity", "minutes, pounds, marks"],
        ["classification", "the label is one of a few classes", "spam or not, a digit 0–9"]
      ] } },
      run("table", "features in X, labels in y", P`
import numpy as np

# made-up journeys: km, traffic lights -> minutes
X = np.array([[3.0, 2], [5.0, 4], [8.0, 3], [2.0, 5]])
y = np.array([9.0, 17.0, 20.0, 14.0])
print("examples and features:", X.shape)
print("labels:", y.shape)
print("first example:", X[0], "->", y[0])`),
      page("Rules"),
      { ul: [
        "`X` holds one **row** for each example and one **column** for each feature. `y` holds one label for each row.",
        "Before training, put some rows aside. They are the **test set**.",
        "Train on the rest. Then score the model once on the test set.",
        "**Never score a model on the data it learnt from.** It has seen those answers.",
        "Shuffle before you split, with a **seed**, so the split is fair and you can repeat it.",
        "Always compare with a **baseline**: the score of a model that ignores the features."
      ] },
      run("split", "shuffle the row numbers, then cut", P`
import numpy as np

X = np.arange(20).reshape(10, 2)
y = np.arange(10) * 100

order = np.random.default_rng(0).permutation(len(X))
cut = int(len(X) * 0.8)
train, test = order[:cut], order[cut:]

X_train, y_train = X[train], y[train]
X_test, y_test = X[test], y[test]
print(X_train.shape, X_test.shape)
print("still paired:", (X_test[:, 0] * 50 == y_test).all())
print("in both:", len(set(train) & set(test)))`),
      { ul: [
        "`permutation(10)` is the numbers 0 to 9 in a shuffled order.",
        "`X[train]` picks those rows. Using the **same** numbers on `y` keeps each row with its own label."
      ] },
      page("Variations"),
      { h: "Scoring a regression: mean absolute error" },
      run("mae", "how far out, on average", P`
import numpy as np

truth = np.array([10.0, 20.0, 30.0])
guess = np.array([12.0, 17.0, 30.0])
errors = guess - truth
print(errors)
print("MAE:", round(np.abs(errors).mean(), 3))`),
      { ul: [ "MAE is in the label's own unit. Here the guesses are about 1.7 minutes out." ] },
      { h: "Its baseline: always say the mean" },
      run("base-mean", "one number for everyone", P`
import numpy as np

y_train = np.array([9.0, 17.0, 20.0, 14.0])
y_test = np.array([12.0, 21.0])

say = y_train.mean()
print("always say", say)
print("baseline MAE:", np.abs(say - y_test).mean())`),
      { h: "Scoring a classifier: accuracy" },
      run("base-class", "the most common class wins often", P`
import numpy as np

# 1 is spam, 0 is not (made-up)
y_train = np.array([0, 0, 1, 0, 0, 0, 1, 0, 0, 0])
y_test = np.array([0, 0, 0, 1, 0])

counts = np.bincount(y_train)
common = counts.argmax()
print("counts:", counts, "say", common)
print("baseline accuracy:", (y_test == common).mean())`),
      { ul: [
        "`np.bincount` counts the 0s, the 1s and so on.",
        "This \"model\" never finds a single spam message, and it scores 0.8. A real model must beat that to be worth anything."
      ] },
      { h: "A model that only remembers" },
      run("memory", "perfect in training, poor on new data", P`
import numpy as np

rng = np.random.default_rng(1)
X = rng.permutation(1000)[:200]
y = rng.integers(0, 2, size=200)      # labels by coin toss
known = dict(zip(X[:100].tolist(), y[:100].tolist()))


def score(xs, ys):
    guess = np.array([known.get(x, 0) for x in xs.tolist()])
    return (guess == ys).mean()


print("on the training rows:", score(X[:100], y[:100]))
print("on new rows:", score(X[100:], y[100:]))`),
      { ul: [
        "The labels are coin tosses: there is nothing to learn. The training score is still perfect.",
        "Only the test score tells the truth. A model that remembers instead of learning is **overfitted**."
      ] },
      { h: "Three sets, when you have choices to make" },
      { table: { head: ["Set", "Used to", "Often about"], rows: [
        ["training", "set the parameters", "60–80%"],
        ["validation", "choose between models or settings", "10–20%"],
        ["test", "report the final score, once", "10–20%"]
      ] } },
      page("Pitfalls"),
      { h: "A missing comma — SyntaxError" },
      run("pit-comma", "two slices, nothing between them", P`
import numpy as np

order = np.random.default_rng(0).permutation(10)
train, test = order[:8] order[8:]
print(len(train), len(test))`),
      { h: "A cut that is not a whole number — TypeError" },
      run("pit-cut", "0.8 of 10 is 8.0", P`
import numpy as np

y = np.arange(10)
print(y[:len(y) * 0.8])`),
      { h: "No shuffle: the test set is all one class" },
      run("pit-order", "the file was sorted by label", P`
import numpy as np

y = np.array([0, 0, 0, 0, 0, 0, 0, 1, 1, 1])
print("train:", y[:7], "test:", y[7:])`),
      { h: "Shuffling X and y separately" },
      run("pit-pairs", "the rows no longer match their labels", P`
import numpy as np

rng = np.random.default_rng(0)
x = np.arange(8)
y = x * 10
a = rng.permutation(x)
b = rng.permutation(y)
print("pairs still right:", (a * 10 == b).sum(), "of 8")`),
      { h: "Errors that cancel" },
      run("pit-abs", "two bad guesses, a perfect score", P`
import numpy as np

errors = np.array([-10.0, 10.0])
print("mean error:", errors.mean())
print("MAE:", np.abs(errors).mean())`),
      page("Connections"),
      { ul: [
        "**Back:** PY3.7 for arrays, masks and seeds.",
        "**Maths:** a sample stands for a population. The test set works the same way: it stands for all the data you have not seen.",
        "**Next:** PB1.2 puts a whole data set into one matrix.",
        "**Later:** PB2.1 shows subtler ways the test answers leak in, and PB2.3 better scores than accuracy."
      ] },
      page("Good practice"),
      { ul: [
        "Work out the baseline before you build anything.",
        "Split first, then look at the training rows only.",
        "Write the seed down with the result.",
        "Report the score with its unit: *2.4 minutes out on average, against 6.1 for the baseline*."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The score to beat* and *Learn the limit*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["a shuffled order", "`np.random.default_rng(0).permutation(len(X))`"],
        ["the cut", "`cut = int(len(X) * 0.8)`"],
        ["training rows", "`X[order[:cut]], y[order[:cut]]`"],
        ["accuracy", "`(guess == y).mean()`"],
        ["mean absolute error", "`np.abs(guess - y).mean()`"],
        ["baseline for a quantity", "`y_train.mean()`"],
        ["baseline for a class", "`np.bincount(y_train).argmax()`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
truth = np.array([1, 0, 1, 1])
guess = np.array([1, 1, 1, 0])
print((guess == truth).mean())`, why: "Two of the four match.", concepts: ["ml-baseline"] },
        { id: "p2", src: P`
import numpy as np
truth = np.array([5.0, 8.0, 2.0])
guess = np.array([6.0, 6.0, 2.0])
print(np.abs(guess - truth).mean())`, why: "The errors are 1, 2 and 0, whatever their signs.", concepts: ["ml-baseline"] },
        { id: "p3", src: P`
import numpy as np
X = np.zeros((50, 3))
cut = int(len(X) * 0.8)
print(X[:cut].shape, X[cut:].shape)`, why: "The rows are split; both parts keep every feature.", concepts: ["ml-data"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to get the most common class.", src: "import numpy as np\n\ny = np.array([2, 0, 2, 1, 2])\nprint(np.bincount(y).@@())", out: "2", answer: "argmax", concepts: ["ml-baseline"] } ],
      bug: [ { id: "b1", q: "It should print True: each test row keeps its own label.", src: "import numpy as np\n\nX = np.arange(10)\ny = X * 2\norder = np.random.default_rng(3).permutation(10)\nX_test = X[order[8:]]\ny_test = y[8:]\nprint((X_test * 2 == y_test).all())", out: "True", fixedText: "prints True", why: "Both need the same row numbers: `y[order[8:]]`.", concepts: ["ml-data"] } ]
    },
    flashcards: [
      ["A feature, and a label?", "What you know about an example, and the answer you want to predict."],
      ["What is a parameter?", "A number inside the model that training sets."],
      ["Regression or classification: a house price?", "Regression: the label is a quantity."],
      ["Why hold back a test set?", "To score the model on examples it has not seen."],
      ["Baseline for a classifier?", "Always say the most common class in the training labels."],
      ["Mean absolute error?", "The average size of the errors, ignoring their signs."],
      ["Why shuffle before the split?", "The file may be sorted, and then the two parts are not alike."]
    ],
    quiz: [
      { q: "95% of messages are not spam. A model scores 95% accuracy. It…", opts: ["is excellent at finding spam messages", "may be no better than the baseline", "must be overfitted", "needs no test set"], ans: 1, why: "Always saying \"not spam\" scores 95% too." },
      { q: "A model scores 100% on the training rows and 52% on the test rows. It has…", opts: ["learnt a general rule from the data", "too few parameters", "too big a test set", "memorised"], ans: 3, why: "It knows the old answers and nothing more." },
      { q: "Which one is regression?", opts: ["Minutes until the bus comes", "Cat or dog in a photo", "Which digit was written in the box", "Pass or fail"], ans: 0, why: "Minutes are a quantity; the others are classes." },
      { q: "Why give the shuffle a seed?", opts: ["It shuffles faster", "It makes the classes equal", "The same split every run", "It removes outliers"], ans: 2, why: "Then two runs, or two models, can be compared fairly." }
    ]
  });

  K.add({ tasks: {
    "PB1.1-baseline": { lesson: "PB1.1", title: "The score to beat", tier: "warm-up", minutes: 10, concepts: ["ml-baseline"], requires: ["np-array"],
      statement: ["The first line is the training labels, whole numbers from 0 up, split by spaces. The second is the test labels.", "Find the most common **training** label (the smallest one wins a tie). Print it, then the accuracy on the test labels of always saying it, to two decimal places."],
      starter: "import numpy as np\n\ny_train = np.array(input().split(), dtype=int)\ny_test = np.array(input().split(), dtype=int)\n",
      examples: [{ stdin: "0 1 0 0 1\n0 1 1 0 0", out: "0\n0.60" }],
      hidden: [{ stdin: "2 2 1 1 0\n2 2 2 1", out: "1\n0.25" }, { stdin: "3 3 3 0\n0 0 0", out: "3\n0.00" }],
      hints: ["np.bincount(y_train) counts each label.", ".argmax() gives the position of the largest count, and the first one on a tie.", "(y_test == common).mean() is the accuracy."],
      answer: P`
import numpy as np

y_train = np.array(input().split(), dtype=int)
y_test = np.array(input().split(), dtype=int)
common = np.bincount(y_train).argmax()
print(common)
print(f"{(y_test == common).mean():.2f}")` },
    "PB1.1-limit": { lesson: "PB1.1", title: "Learn the limit", tier: "core", minutes: 20, concepts: ["ml-data", "ml-baseline"], requires: ["py-def"],
      statement: ["Four lines: training values, training labels (0 or 1), test values, test labels. The values are whole numbers.", "The model says 1 when a value is at or above a limit. Try each **training value** as the limit, and keep the one with the best accuracy on the training rows (the smallest on a tie).", "Print the limit, the training accuracy and the test accuracy, the last two to two decimal places."],
      starter: "import numpy as np\n\nx_train, y_train, x_test, y_test = [np.array(input().split(), dtype=int) for _ in range(4)]\n",
      examples: [{ stdin: "1 2 3 4 5 6\n0 0 1 0 1 1\n2 4 7\n0 0 1", out: "limit 3\ntrain 0.83\ntest 0.67" }],
      hidden: [{ stdin: "9 4 7 2\n1 0 1 0\n5 8\n0 1", out: "limit 7\ntrain 1.00\ntest 1.00" }, { stdin: "5 1 3\n0 1 1\n2 6 9 1\n1 0 0 1", out: "limit 1\ntrain 0.67\ntest 0.50" }],
      hints: ["Write accuracy(limit, x, y), which returns ((x >= limit) == y).mean().", "Go through sorted(x_train.tolist()), and change the best only when a score is strictly higher.", "max(sorted(x_train.tolist()), key=...) keeps the first of equals, which is the smallest."],
      answer: P`
import numpy as np

x_train, y_train, x_test, y_test = [np.array(input().split(), dtype=int) for _ in range(4)]


def accuracy(limit, x, y):
    return ((x >= limit) == y).mean()


limits = sorted(x_train.tolist())
best = max(limits, key=lambda limit: accuracy(limit, x_train, y_train))
print("limit", best)
print(f"train {accuracy(best, x_train, y_train):.2f}")
print(f"test {accuracy(best, x_test, y_test):.2f}")` }
  } });

  K.add({ cards: {
    "pb11-common": { lesson: "PB1.1", kind: "predict", concepts: ["ml-baseline"], vary: function (r) {
      var c = r(2), n = 5 + r(4), k = 1 + r(2), ys = []; for (var i = 0; i < n; i++) ys.push(i % 3 === 1 && k-- > 0 ? 1 - c : c);
      var t = some(r, 4, 0, 1);
      return { prompt: "What does this print?", src: "import numpy as np\n\ny_train = np.array([" + ys.join(", ") + "])\ny_test = np.array([" + t.join(", ") + "])\ncommon = np.bincount(y_train).argmax()\nprint(common, (y_test == common).mean())", why: "The baseline is the most common training class, scored on the test labels." }; } },
    "pb11-split": { lesson: "PB1.1", kind: "predict", concepts: ["ml-data"], vary: function (r) {
      var n = 10 * (2 + r(9)), d = 2 + r(5), f = pick(r, ["0.5", "0.7", "0.9"]);
      return { prompt: "What does this print?", src: "import numpy as np\n\nX = np.zeros((" + n + ", " + d + "))\norder = np.random.default_rng(0).permutation(len(X))\ncut = round(len(X) * " + f + ")\nprint(X[order[:cut]].shape, X[order[cut:]].shape)", why: "The cut shares out the rows. Every row keeps all its features." }; } },
    "pb11-mae": { lesson: "PB1.1", kind: "write", concepts: ["ml-baseline"], vary: function (r) {
      var a = some(r, 4, 10, 40), b = a.map(function (x) { return x + r(9) - 4; }); b[0] = a[0] + 3; b[1] = a[1] - 2;
      var m = function (p, q) { return (p.reduce(function (s, x, i) { return s + Math.abs(x - q[i]); }, 0) / 4).toFixed(2); };
      var c = some(r, 4, 0, 9), d = c.map(function (x, i) { return x + (i % 2 ? 4 : -4); });
      return { prompt: "The first line is the true values and the second the guesses. Print the mean absolute error to 2 decimal places.", starter: "import numpy as np\n\ntruth = np.array(input().split(), dtype=float)\nguess = np.array(input().split(), dtype=float)\n",
        cases: [{ stdin: a.join(" ") + "\n" + b.join(" "), out: m(a, b) }, { stdin: c.join(" ") + "\n" + d.join(" "), out: m(c, d) }],
        answer: "import numpy as np\n\ntruth = np.array(input().split(), dtype=float)\nguess = np.array(input().split(), dtype=float)\nprint(f\"{np.abs(guess - truth).mean():.2f}\")" }; } }
  } });

  /* ================================================================
     PB1.2 Data as matrices
     ================================================================ */
  K.add({ concepts: {
    "ml-matrix": { name: "A data set as a matrix", lesson: "PB1.2", about: "rows are examples, X @ w, one-hot, shapes" },
    "ml-scale": { name: "Standardising", lesson: "PB1.2", about: "mean 0, spread 1, from the training rows" },
    "ml-distance": { name: "Distance to every row", lesson: "PB1.2", about: "broadcast, square, add across" }
  } });

  K.lesson("PB1.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Every model in this part does the same few things: multiply features by weights, add up, compare rows.",
        "Written as loops, that is slow and hides the idea.",
        "Put the data in a matrix and each one is a single line."
      ] },
      page("Core idea"),
      run("matrix", "one row an example, one column a feature", P`
import numpy as np

# made-up flats: size in square metres, rooms, km to the station
X = np.array([[50.0, 2, 1.0],
              [80.0, 3, 4.0],
              [65.0, 3, 0.5],
              [30.0, 1, 2.0]])
y = np.array([210.0, 260.0, 280.0, 130.0])   # price, thousands

n, d = X.shape
print(n, "examples,", d, "features")
print("one example:", X[2])
print("one feature:", X[:, 0])`),
      { p: "A **linear model** has one weight for each feature. Its prediction is the features times the weights, added up:" },
      run("weights", "every prediction in one step", P`
import numpy as np

X = np.array([[50.0, 2, 1.0],
              [80.0, 3, 4.0]])
w = np.array([3.0, 20.0, -10.0])

print(50 * 3 + 2 * 20 + 1 * -10)    # the first row by hand
print(X @ w)                        # every row`),
      text("the shapes: the inner numbers must match, and vanish", P`
   X      @    w     ->  predictions
(2, 3)    @   (3,)   ->  (2,)
    └── same ──┘`),
      page("Rules"),
      { ul: [
        "`X` is `(n, d)`: n examples, d features. `y` is `(n,)`. `w` is `(d,)`.",
        "`X @ w` needs the columns of `X` to equal the length of `w`. The answer has one number a row.",
        "`axis=0` goes down the rows: one answer for each **feature**. `axis=1` goes across: one for each **example**.",
        "Features come in different units, so **standardise** them: take away the column's mean, divide by its standard deviation.",
        "Take the mean and the deviation from the **training rows only**, and use the same two on the test rows."
      ] },
      run("standard", "mean 0 and spread 1 in every column", P`
import numpy as np

X = np.array([[50.0, 2], [80.0, 3], [65.0, 3], [30.0, 1]])
mean = X.mean(axis=0)
std = X.std(axis=0)
print("mean:", np.round(mean, 2))
print("std: ", np.round(std, 2))

Z = (X - mean) / std
print(np.round(Z, 2))
print("new std:", np.round(Z.std(axis=0), 2))`),
      { ul: [
        "`X - mean` works because the one row of means is **broadcast**: used for every row.",
        "A 1.0 in `Z` means *one standard deviation above the average*, whatever the unit was."
      ] },
      page("Variations"),
      { h: "The test rows use the training numbers" },
      run("train-stats", "a new flat, on the training scale", P`
import numpy as np

train = np.array([[50.0, 2], [80.0, 3], [65.0, 3], [30.0, 1]])
test = np.array([[80.0, 3]])
mean, std = train.mean(axis=0), train.std(axis=0)

print("right:", np.round((test - mean) / std, 2))
print("same as training row 1:", np.round((train[1] - mean) / std, 2))`),
      { ul: [ "The same flat gets the same numbers in both sets. With the test set's own mean it would not." ] },
      { h: "A column that never changes" },
      run("constant", "its deviation is 0, so divide by 1", P`
import numpy as np

X = np.array([[1.0, 7], [3.0, 7], [5.0, 7]])
std = X.std(axis=0)
std[std == 0] = 1
print(np.round((X - X.mean(axis=0)) / std, 2))`),
      { h: "Words as columns: one-hot" },
      run("onehot", "one column for each kind", P`
import numpy as np

fuel = ["petrol", "electric", "petrol", "diesel"]
kinds = sorted(set(fuel))
codes = [kinds.index(f) for f in fuel]
print(kinds, codes)

table = np.eye(len(kinds))[codes]
print(table)`),
      { ul: [
        "`np.eye(3)` has 1s on the diagonal. Picking row 2 of it gives `[0. 0. 1.]`.",
        "Codes 0, 1, 2 used as one feature would say petrol is *twice* electric. One-hot makes no such claim."
      ] },
      { h: "Distance from one point to every row" },
      run("distance", "subtract, square, add across, root", P`
import numpy as np

X = np.array([[0.0, 0], [3.0, 4], [6.0, 8], [1.0, 1]])
point = np.array([0.0, 0])

gaps = X - point                          # (4, 2)
d = np.sqrt((gaps ** 2).sum(axis=1))      # (4,)
print(np.round(d, 3))
print("order, nearest first:", d.argsort())`),
      { ul: [ "This is Pythagoras, with as many sides as there are features." ] },
      { h: "Every pair at once" },
      run("pairs", "an extra axis does the pairing", P`
import numpy as np

A = np.array([[0.0, 0], [3.0, 4]])            # (2, 2)
B = np.array([[0.0, 0], [6.0, 8], [3.0, 0]])  # (3, 2)
gaps = A[:, None, :] - B[None, :, :]
print(gaps.shape)
print(np.sqrt((gaps ** 2).sum(axis=2)))`),
      page("Under the hood"),
      { ul: [
        "Broadcasting lines the shapes up from the **right**.",
        "Two sizes fit if they are equal, or one of them is 1 or missing. That one is repeated."
      ] },
      text("three cases", P`
(4, 3) - (3,)    ->  (4, 3)   the row is repeated 4 times
(4, 1) - (4,)    ->  (4, 4)   both are repeated: every pair!
(4, 3) - (4,)    ->  error    3 against 4`),
      page("Pitfalls"),
      { h: "The brackets do not close — SyntaxError" },
      run("pit-bracket", "count them from the inside", P`
import numpy as np

X = np.array([[1.0, 2], [3.0, 4]])
print(np.sqrt((X ** 2).sum(axis=1))`),
      { h: "The wrong number of weights — ValueError" },
      run("pit-matmul", "three features, two weights", P`
import numpy as np

X = np.ones((4, 3))
w = np.array([1.0, 2.0])
print(X @ w)`),
      { h: "(n,) against (n, 1): no error at all" },
      run("pit-column", "sixteen numbers instead of four", P`
import numpy as np

y = np.array([1.0, 2, 3, 4])
guess = y.reshape(-1, 1)            # a column, (4, 1)
print((guess - y).shape)
print("error of a perfect guess:", np.abs(guess - y).mean())
print("flattened first:", np.abs(guess.ravel() - y).mean())`),
      { h: "Standardising the test set by itself" },
      run("pit-own", "two very big flats become average", P`
import numpy as np

train = np.array([30.0, 50, 65, 80])
test = np.array([200.0, 210])
print("own numbers:     ", (test - test.mean()) / test.std())
print("training numbers:", np.round((test - train.mean()) / train.std(), 1))`),
      { h: "No axis: one mean for everything" },
      run("pit-axis", "metres and rooms averaged together", P`
import numpy as np

X = np.array([[50.0, 2], [80.0, 3]])
print(X.mean())
print(X.mean(axis=0))`),
      page("Connections"),
      { ul: [
        "**Back:** PY3.7 for `axis`, masks and broadcasting; PB1.1 for the split.",
        "**Maths:** `X @ w` is a matrix times a vector, one scalar product a row. Standardising is the z of the normal distribution.",
        "**Next:** PB1.3 finds the weights. PB1.6 and PB1.7 are built on the distances."
      ] },
      page("Good practice"),
      { ul: [
        "Write the shape beside each new array as a comment: `# (n, d)`.",
        "When a result looks odd, print `.shape` before anything else.",
        "Keep `y` as `(n,)`. If a tool hands you `(n, 1)`, call `.ravel()`.",
        "Keep the training mean and deviation: every new example needs them."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *On the training scale* and *The nearest row*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["examples, features", "`n, d = X.shape`"],
        ["predictions", "`X @ w`"],
        ["one mean a feature", "`X.mean(axis=0)`"],
        ["standardised", "`(X - mean) / std`"],
        ["one-hot rows", "`np.eye(k)[codes]`"],
        ["distances to a point", "`np.sqrt(((X - p) ** 2).sum(axis=1))`"],
        ["nearest first", "`d.argsort()`"],
        ["(n, 1) to (n,)", "`a.ravel()`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
X = np.array([[1, 2], [3, 4], [0, 5]])
w = np.array([10, 1])
print(X @ w)`, why: "One answer a row: ten times the first feature, plus the second.", concepts: ["ml-matrix"] },
        { id: "p2", src: P`
import numpy as np
print(np.eye(3)[[2, 0]])`, why: "Row 2 of the identity, then row 0.", concepts: ["ml-matrix"] },
        { id: "p3", src: P`
import numpy as np
X = np.array([[0.0, 0], [6.0, 8]])
p = np.array([3.0, 4])
print(np.sqrt(((X - p) ** 2).sum(axis=1)))`, why: "Both rows are 3 across and 4 up from the point: 5 away.", concepts: ["ml-distance"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the test value is put on the training scale.", src: "import numpy as np\n\ntrain = np.array([2.0, 4.0, 6.0, 8.0])\ntest = np.array([5.0, 10.0])\nz = (test - @@.mean()) / train.std()\nprint(np.round(z, 2))", out: "[0.   2.24]", answer: "train", concepts: ["ml-scale"] } ],
      bug: [ { id: "b1", q: "It should print one mean for each feature: [2. 20.].", src: "import numpy as np\n\nX = np.array([[1.0, 10.0], [3.0, 30.0]])\nprint(X.mean(axis=1))", out: "[ 2. 20.]", fixedText: "prints [ 2. 20.]", why: "`axis=0` goes down the rows and gives one answer a column.", concepts: ["ml-matrix"] } ]
    },
    flashcards: [
      ["The shape of `X`?", "(examples, features)."],
      ["The shape of `X @ w` when `X` is (100, 5)?", "(100,): one prediction a row. `w` must be (5,)."],
      ["Standardise a column?", "Take away its mean, divide by its standard deviation."],
      ["Whose mean do you use on the test rows?", "The training rows' mean."],
      ["Why one-hot instead of codes 0, 1, 2?", "Codes claim an order and sizes the kinds do not have."],
      ["Distance from `p` to every row?", "`np.sqrt(((X - p) ** 2).sum(axis=1))`"],
      ["(4, 1) minus (4,) gives…", "(4, 4): every pair, with no error."]
    ],
    quiz: [
      { q: "`X` is (200, 6). `X.std(axis=0)` has…", opts: ["200 numbers", "1 number", "1,200 numbers", "6 numbers"], ans: 3, why: "One for each feature." },
      { q: "A test column is standardised with its own mean. What goes wrong?", opts: ["Python raises an error", "It is no longer on the scale the model was trained on", "Nothing at all: each set should have its own mean of 0", "The labels change"], ans: 1, why: "The same flat would get different numbers in the two sets." },
      { q: "`X @ w` fails with X (50, 4) and w (50,). Why?", opts: ["w needs one weight a feature: 4", "w has to be sorted into order first", "X must be square", "@ needs whole numbers"], ans: 0, why: "The inner sizes must match: 4 and 4." },
      { q: "Five colours, one-hot, are how many columns?", opts: ["1", "2", "5", "It depends on how many rows there are"], ans: 2, why: "One column for each kind." }
    ]
  });

  K.add({ tasks: {
    "PB1.2-scale": { lesson: "PB1.2", title: "On the training scale", tier: "warm-up", minutes: 15, concepts: ["ml-scale"], requires: ["np-vector"],
      statement: ["The first line is a whole number `n`. The next `n` lines are the training rows; the lines after them are test rows. The numbers on a line are split by spaces.", "Standardise the test rows with the training mean and standard deviation. A column that never changes in training is divided by 1.", "Print each test row's numbers to two decimal places, split by spaces."],
      starter: "import sys\n\nimport numpy as np\n\nn = int(input())\nrows = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "2\n1 10\n3 30\n4 25\n1 50", out: "2.00 0.50\n-1.00 3.00" }],
      hidden: [{ stdin: "3\n5 1\n5 2\n5 6\n7 4", out: "2.00 0.46" }, { stdin: "4\n2\n4\n6\n8\n10\n1", out: "2.24\n-1.79" }],
      hints: ["train, test = rows[:n], rows[n:]", "std = train.std(axis=0), then std[std == 0] = 1.", "Loop over the finished rows, and join f\"{v:.2f}\" for each value."],
      answer: P`
import sys

import numpy as np

n = int(input())
rows = np.array([line.split() for line in sys.stdin], dtype=float)
train, test = rows[:n], rows[n:]
mean, std = train.mean(axis=0), train.std(axis=0)
std[std == 0] = 1
for row in (test - mean) / std:
    print(" ".join(f"{v:.2f}" for v in row))` },
    "PB1.2-nearest": { lesson: "PB1.2", title: "The nearest row", tier: "core", minutes: 15, concepts: ["ml-distance", "ml-matrix"], requires: ["np-array"],
      statement: ["The first line is a point. Each later line is a name and that many numbers.", "Print the names in order of distance from the point, nearest first, each with its distance to two decimal places. Rows that are equally far stay in the order they came.", "Work out all the distances at once, with `axis`."],
      starter: "import sys\n\nimport numpy as np\n\npoint = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "0 0\nAda 3 4\nBo 1 1\nCy 0 2", out: "Bo 1.41\nCy 2.00\nAda 5.00" }],
      hidden: [{ stdin: "1 2 3\nfar 9 9 9\nhere 1 2 3\nx 1 2 5\ny 3 2 3", out: "here 0.00\nx 2.00\ny 2.00\nfar 12.21" }],
      rules: [uses(/axis\s*=/, "Add along an axis, for every row at once.")],
      hints: ["Collect names in a list and the numbers in a list of rows, then X = np.array(rows, dtype=float).", "np.sqrt(((X - point) ** 2).sum(axis=1)) gives one distance a row.", "d.argsort(kind=\"stable\") gives the row numbers, nearest first, with ties in order."],
      answer: P`
import sys

import numpy as np

point = np.array(input().split(), dtype=float)
names, rows = [], []
for line in sys.stdin:
    name, *numbers = line.split()
    names.append(name)
    rows.append(numbers)
X = np.array(rows, dtype=float)
d = np.sqrt(((X - point) ** 2).sum(axis=1))
for i in d.argsort(kind="stable"):
    print(f"{names[i]} {d[i]:.2f}")` }
  } });

  K.add({ cards: {
    "pb12-matmul": { lesson: "PB1.2", kind: "predict", concepts: ["ml-matrix"], vary: function (r) {
      var a = some(r, 4, 0, 6), w = [1 + r(4), pick(r, [10, 5, -1, 2])];
      return { prompt: "What does this print?", src: "import numpy as np\n\nX = np.array([[" + a[0] + ", " + a[1] + "],\n              [" + a[2] + ", " + a[3] + "]])\nw = np.array([" + w.join(", ") + "])\nprint(X @ w)", why: "Each row's features times the weights, added up." }; } },
    "pb12-shape": { lesson: "PB1.2", kind: "predict", concepts: ["ml-matrix", "ml-distance"], vary: function (r) {
      var n = 3 + r(40), d = 2 + r(7), q = pick(r, [["((X - X[0]) ** 2).sum(axis=1)", "One total for each row."], ["X.mean(axis=0)", "One mean for each column."], ["X @ np.ones(" + d + ")", "One answer for each row."], ["X - X.mean(axis=0)", "The row of means is used for every row; the shape stays."]]);
      return { prompt: "What does this print?", src: "import numpy as np\n\nX = np.zeros((" + n + ", " + d + "))\nprint((" + q[0] + ").shape)", why: q[1] }; } },
    "pb12-scale": { lesson: "PB1.2", kind: "write", concepts: ["ml-scale"], vary: function (r) {
      /* two values m - s and m + s: the mean is m and the deviation s */
      var one = function () { var m = 5 + r(20), s = pick(r, [2, 4, 5]), k = pick(r, [-2, -1, 1, 2, 3]); return { stdin: (m - s) + " " + (m + s) + "\n" + (m + k * s) + " " + (m + s), out: k.toFixed(2) + "\n1.00" }; };
      return { prompt: "The first line is training values and the second test values. Print each test value standardised with the training mean and deviation, to 2 decimal places, one a line.", starter: "import numpy as np\n\ntrain = np.array(input().split(), dtype=float)\ntest = np.array(input().split(), dtype=float)\n",
        cases: [one(), one()], answer: "import numpy as np\n\ntrain = np.array(input().split(), dtype=float)\ntest = np.array(input().split(), dtype=float)\nfor z in (test - train.mean()) / train.std():\n    print(f\"{z:.2f}\")" }; } },
    "pb12-nearest": { lesson: "PB1.2", kind: "write", concepts: ["ml-distance"], vary: function (r) {
      var one = function () { var p = some(r, 2, 0, 9), at = r(4), rows = []; for (var i = 0; i < 4; i++) { var k = i === at ? 1 : 3 + i; rows.push([p[0] + (r(2) ? k : -k), p[1] + (r(2) ? 1 : -1)]); }
        return { stdin: p.join(" ") + "\n" + rows.map(function (x) { return x.join(" "); }).join("\n"), out: at + "\n1.41" }; };
      return { prompt: "The first line is a point; the later lines are rows of a matrix. Print the number of the nearest row (from 0), then its distance to 2 decimal places.", starter: "import sys\n\nimport numpy as np\n\npoint = np.array(input().split(), dtype=float)\nX = np.array([line.split() for line in sys.stdin], dtype=float)\n",
        cases: [one(), one()], rules: [uses(/axis\s*=/, "Work out every distance at once, with an axis.")], answer: "import sys\n\nimport numpy as np\n\npoint = np.array(input().split(), dtype=float)\nX = np.array([line.split() for line in sys.stdin], dtype=float)\nd = np.sqrt(((X - point) ** 2).sum(axis=1))\nprint(d.argmin())\nprint(f\"{d.min():.2f}\")" }; } }
  } });
})();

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

  /* ================================================================
     PB1.3 Linear regression
     ================================================================ */
  K.add({ concepts: {
    "ml-linear": { name: "Fitting a line", lesson: "PB1.3", about: "slope, intercept, lstsq and the column of ones" },
    "ml-mse": { name: "Squared error and R²", lesson: "PB1.3", about: "what the fit makes small, and how good it is" }
  } });

  K.lesson("PB1.3", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You have points on a scatter graph, and you want the line that fits them best.",
        "By eye, everyone draws a different one. We need a number that says how bad a line is, and then the line that makes it smallest.",
        "Linear regression is that line. It is the first model to try on any quantity."
      ] },
      page("Core idea"),
      run("residuals", "how far each point is from a line", P`
import numpy as np

# made-up data: hours revised, mark
x = np.array([1.0, 2, 3, 4, 5])
y = np.array([52.0, 55, 61, 64, 68])


def mse(slope, intercept):
    residual = y - (slope * x + intercept)
    return (residual ** 2).mean()


print("residuals of y = 5x + 45:", y - (5 * x + 45))
print("its MSE:", mse(5, 45))
print("a flat line at 60:", mse(0, 60))
print("y = 4x + 48:", mse(4, 48))`),
      { ul: [
        "A **residual** is the true value minus the prediction.",
        "Square each one and take the mean: the **mean squared error**, MSE. Smaller is better.",
        "Squaring stops plus and minus cancelling, and makes one big miss count for more than several small ones."
      ] },
      { p: "The line with the smallest MSE can be worked out directly:" },
      run("formula", "the best slope and intercept", P`
import numpy as np

x = np.array([1.0, 2, 3, 4, 5])
y = np.array([52.0, 55, 61, 64, 68])

dx, dy = x - x.mean(), y - y.mean()
slope = (dx * dy).sum() / (dx ** 2).sum()
intercept = y.mean() - slope * x.mean()
print(f"mark = {slope:.2f} * hours + {intercept:.2f}")

guess = slope * x + intercept
print(f"MSE: {((y - guess) ** 2).mean():.2f}")
print(f"3.5 hours: {slope * 3.5 + intercept:.2f}")`),
      page("Rules"),
      { ul: [
        "The slope is how much the prediction changes when the feature goes up by **one unit**.",
        "The intercept is the prediction when every feature is 0. It may make no sense on its own.",
        "The best line always passes through the point of means.",
        "With several features there is one weight for each, plus the intercept: `X @ w + b`.",
        "To let one matrix product do it all, give `X` an extra **column of ones**. Its weight is the intercept."
      ] },
      run("lstsq", "the same line from NumPy", P`
import numpy as np

x = np.array([1.0, 2, 3, 4, 5])
y = np.array([52.0, 55, 61, 64, 68])

A = np.column_stack([x, np.ones(len(x))])
print(A[:2])
w, *_ = np.linalg.lstsq(A, y, rcond=None)
print(np.round(w, 2))`),
      { ul: [
        "`lstsq` is *least squares*: it finds the `w` that makes the squared error of `A @ w` smallest.",
        "It returns four things. The weights are the first; `*_` collects the rest."
      ] },
      page("Variations"),
      { h: "Several features" },
      run("several", "made-up flats, made with a known rule", P`
import numpy as np

rng = np.random.default_rng(0)
n = 200
size = rng.uniform(30, 120, n)       # square metres
km = rng.uniform(0, 10, n)           # to the station
noise = rng.normal(0, 5, n)
price = 3 * size - 8 * km + 40 + noise   # the rule to find

A = np.column_stack([size, km, np.ones(n)])
w, *_ = np.linalg.lstsq(A, price, rcond=None)
for name, weight in zip(["size", "km", "intercept"], w):
    print(f"{name:<10}{weight:7.1f}")`),
      { ul: [
        "The fit found numbers close to the ones that made the data: 3, -8 and 40.",
        "Read a weight as: *with the other features held still*, one more kilometre takes about 8 thousand off."
      ] },
      { h: "How good is it? R²" },
      run("r2", "1 is perfect, 0 is no better than the mean", P`
import numpy as np


def r2(y, guess):
    left = ((y - guess) ** 2).sum()
    start = ((y - y.mean()) ** 2).sum()
    return 1 - left / start


x = np.array([1.0, 2, 3, 4, 5])
y = np.array([52.0, 55, 61, 64, 68])
print(f"the best line: {r2(y, 4.1 * x + 47.7):.3f}")
print(f"always the mean: {r2(y, np.full(5, 60.0)):.3f}")
print(f"a silly line: {r2(y, 10 * x):.3f}")`),
      { ul: [
        "R² is the share of the spread in `y` that the model explains.",
        "It can go **below 0**: worse than always saying the mean, the baseline from PB1.1."
      ] },
      { h: "Which feature matters most?" },
      run("compare", "standardise before you compare weights", P`
import numpy as np

rng = np.random.default_rng(0)
size = rng.uniform(30, 120, 200)
km = rng.uniform(0, 10, 200)
price = 3 * size - 8 * km + 40

X = np.column_stack([size, km])
Z = (X - X.mean(axis=0)) / X.std(axis=0)
A = np.column_stack([Z, np.ones(200)])
w, *_ = np.linalg.lstsq(A, price, rcond=None)
print("size:", round(w[0]), " km:", round(w[1]))`),
      { ul: [ "The raw weight of `km` is bigger, 8 against 3. But sizes vary far more than distances, so size moves the price more." ] },
      { h: "One wild point" },
      run("outlier", "squaring lets it pull the line", P`
import numpy as np


def line(x, y):
    dx = x - x.mean()
    slope = (dx * (y - y.mean())).sum() / (dx ** 2).sum()
    return round(slope, 2), round(y.mean() - slope * x.mean(), 2)


x = np.array([1.0, 2, 3, 4, 5, 6])
y = np.array([52.0, 55, 61, 64, 68, 72])
print("clean:  ", *line(x, y))
y[5] = 12      # typed wrongly: 72 became 12
print("one slip:", *line(x, y))`),
      page("Pitfalls"),
      { h: "One bracket too many — SyntaxError" },
      run("pit-bracket", "nothing opened it", P`
import numpy as np

x = np.array([1.0, 2, 3])
guess = 4 * x + 48)
print(guess)`),
      { h: "All four results used as the weights — ValueError" },
      run("pit-four", "lstsq returns a tuple", P`
import numpy as np

A = np.array([[1.0, 1], [2.0, 1], [3.0, 1]])
w = np.linalg.lstsq(A, np.array([3.0, 5, 7]), rcond=None)
print(A @ w)`),
      { h: "No column of ones" },
      run("pit-ones", "the line is forced through 0", P`
import numpy as np

x = np.array([1.0, 2, 3, 4, 5])
y = np.array([52.0, 55, 61, 64, 68])
w, *_ = np.linalg.lstsq(x.reshape(-1, 1), y, rcond=None)
print("slope:", np.round(w, 2))
print("guess for 1 hour:", np.round(w[0] * 1, 1), "true:", y[0])`),
      { h: "Outside the data" },
      run("pit-outside", "the line does not know the paper is out of 100", P`
print("5 hours: ", round(4.1 * 5 + 47.7, 1))
print("20 hours:", round(4.1 * 20 + 47.7, 1))`),
      { h: "Two columns that say the same thing" },
      run("pit-same", "the weight is shared out", P`
import numpy as np

metres = np.array([1.0, 2, 3, 4])
y = 10 * metres
A = np.column_stack([metres, metres])
w, _, rank, _ = np.linalg.lstsq(A, y, rcond=None)
print(np.round(w, 2), "different columns:", rank)`),
      { ul: [ "5 and 5, or 10 and 0, or 13 and -3: all fit equally well. The predictions are fine; the separate weights mean nothing." ] },
      page("Connections"),
      { ul: [
        "**Back:** PB1.2 for `X @ w`; PB1.1 for the baseline.",
        "**Maths:** this is the regression line of y on x from Statistics. Its warnings hold here too: do not extrapolate, and correlation is not cause.",
        "**Next:** PB1.4 finds the same weights by small steps, which works for models with no formula."
      ] },
      page("Good practice"),
      { ul: [
        "Plot or print the residuals. A pattern in them means a straight line is the wrong shape.",
        "Fit on the training rows; report MAE or R² on the test rows.",
        "Say *is linked to*, not *causes*, when you read a weight.",
        "Look at an outlier before you remove it. It may be the most interesting row."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The best line* and *Weights and R²*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["residuals", "`y - guess`"],
        ["mean squared error", "`((y - guess) ** 2).mean()`"],
        ["the slope", "`(dx * dy).sum() / (dx ** 2).sum()`"],
        ["the intercept", "`y.mean() - slope * x.mean()`"],
        ["a column of ones", "`np.column_stack([X, np.ones(len(X))])`"],
        ["every weight", "`w, *_ = np.linalg.lstsq(A, y, rcond=None)`"],
        ["R²", "`1 - ((y - guess) ** 2).sum() / ((y - y.mean()) ** 2).sum()`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
x = np.array([1.0, 2, 3, 4])
y = np.array([5.0, 7, 12, 14])
residual = y - (3 * x + 2)
print(residual, (residual ** 2).mean())`, why: "Two points miss, each by 1. The squares are 0, 1, 1 and 0.", concepts: ["ml-mse"] },
        { id: "p2", src: P`
import numpy as np
x = np.array([0.0, 1, 2])
print(np.column_stack([x, np.ones(3)]).shape)`, why: "One column for the feature and one of ones.", concepts: ["ml-linear"] },
        { id: "p3", src: P`
slope, intercept = 2.5, 10
print(slope * 4 + intercept)
print((slope * 5 + intercept) - (slope * 4 + intercept))`, why: "One more unit of the feature adds exactly the slope.", concepts: ["ml-linear"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap to get the weights alone.", src: "import numpy as np\n\nA = np.array([[1.0, 1], [2.0, 1], [3.0, 1]])\ny = np.array([3.0, 5, 7])\nw, @@ = np.linalg.lstsq(A, y, rcond=None)\nprint(np.round(w, 2))", out: "[2. 1.]", answer: "*_", concepts: ["ml-linear"] } ],
      bug: [ { id: "b1", q: "It should print 0.0: always saying the mean explains nothing.", src: "import numpy as np\n\ny = np.array([2.0, 4, 9])\nguess = np.full(3, y.mean())\nleft = ((y - guess) ** 2).sum()\nstart = (y ** 2).sum()\nprint(1 - left / start)", out: "0.0", fixedText: "prints 0.0", why: "Compare with the spread about the mean: `((y - y.mean()) ** 2).sum()`.", concepts: ["ml-mse"] } ]
    },
    flashcards: [
      ["What is a residual?", "The true value minus the prediction."],
      ["What does linear regression make smallest?", "The mean squared error."],
      ["The slope, in words?", "How much the prediction changes for one more unit of the feature."],
      ["Why the column of ones?", "Its weight is the intercept. Without it the line goes through 0."],
      ["R² of 0?", "No better than always predicting the mean."],
      ["Can R² be negative?", "Yes: the model is worse than the mean."],
      ["Why does one outlier matter so much?", "Its error is squared, so it pulls the line towards itself."]
    ],
    quiz: [
      { q: "The weight on `km` is -8, with price in thousands. It means…", opts: ["price is 8 thousand at 0 km", "distance explains 8% of the price", "each extra km goes with 8 thousand less, other features equal", "a flat 8 km out from the station is worth nothing, whatever its size"], ans: 2, why: "A weight is the change for one unit of its feature." },
      { q: "Why square the residuals?", opts: ["So that opposite errors cannot cancel", "To make them all smaller", "To change the units to those of the feature", "Because NumPy needs it"], ans: 0, why: "It also makes large misses count for more." },
      { q: "A model has R² = -0.4 on the test rows. It is…", opts: ["40% accurate", "sloping downwards", "impossible, so there is a bug in the R² formula", "worse than saying the mean"], ans: 3, why: "R² is 0 for the mean, and has no lower limit." },
      { q: "Marks were fitted for 1 to 5 hours. The line's guess for 30 hours is…", opts: ["as reliable as the others", "not to be trusted", "always too low, since marks keep rising", "exactly the intercept"], ans: 1, why: "Nothing in the data says the line goes on that far." }
    ]
  });

  K.add({ tasks: {
    "PB1.3-line": { lesson: "PB1.3", title: "The best line", tier: "warm-up", minutes: 15, concepts: ["ml-linear"], requires: ["np-vector"],
      statement: ["The first line is the x values, the second the y values, and the third one new x.", "Fit the line with the smallest squared error. Print `slope S`, `intercept I` and `guess G` (for the new x), each to two decimal places."],
      starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nnew = float(input())\n",
      examples: [{ stdin: "1 2 3 4 5\n52 55 61 64 68\n3.5", out: "slope 4.10\nintercept 47.70\nguess 62.05" }],
      hidden: [{ stdin: "0 10\n5 25\n-1", out: "slope 2.00\nintercept 5.00\nguess 3.00" }, { stdin: "2 4 9 1\n8 7 1 9\n6", out: "slope -1.00\nintercept 10.25\nguess 4.25" }],
      hints: ["dx = x - x.mean() and dy = y - y.mean().", "slope = (dx * dy).sum() / (dx ** 2).sum()", "intercept = y.mean() - slope * x.mean()"],
      answer: P`
import numpy as np

x = np.array(input().split(), dtype=float)
y = np.array(input().split(), dtype=float)
new = float(input())
dx, dy = x - x.mean(), y - y.mean()
slope = (dx * dy).sum() / (dx ** 2).sum()
intercept = y.mean() - slope * x.mean()
print(f"slope {slope:.2f}")
print(f"intercept {intercept:.2f}")
print(f"guess {slope * new + intercept:.2f}")` },
    "PB1.3-weights": { lesson: "PB1.3", title: "Weights and R²", tier: "core", minutes: 20, concepts: ["ml-linear", "ml-mse"], requires: ["ml-matrix"],
      statement: ["The first line is the feature names. Each later line is one example: its features in that order, then its label.", "Fit one weight a feature and an intercept. Print each name with its weight, then `intercept` with its own, then `R2` with the model's R² on these rows. Use one space, and two decimal places."],
      starter: "import sys\n\nimport numpy as np\n\nnames = input().split()\nrows = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "size km\n50 1 190\n80 4 250\n65 2 235\n30 2 150\n90 9 215", out: "size 2.41\nkm -10.16\nintercept 92.53\nR2 0.96" }],
      hidden: [{ stdin: "a\n1 3\n2 5\n3 4\n4 9", out: "a 1.70\nintercept 1.00\nR2 0.70" }, { stdin: "a b\n1 0 7\n0 1 1\n1 1 6\n2 1 11\n3 5 12", out: "a 5.00\nb -1.00\nintercept 2.00\nR2 1.00" }],
      hints: ["X, y = rows[:, :-1], rows[:, -1] cuts off the last column.", "A = np.column_stack([X, np.ones(len(X))]), and then lstsq.", "guess = A @ w. R² is 1 minus the squares left over, divided by the squares about the mean."],
      answer: P`
import sys

import numpy as np

names = input().split()
rows = np.array([line.split() for line in sys.stdin], dtype=float)
X, y = rows[:, :-1], rows[:, -1]
A = np.column_stack([X, np.ones(len(X))])
w, *_ = np.linalg.lstsq(A, y, rcond=None)
for name, weight in zip(names + ["intercept"], w):
    print(f"{name} {weight:.2f}")
left = ((y - A @ w) ** 2).sum()
start = ((y - y.mean()) ** 2).sum()
print(f"R2 {1 - left / start:.2f}")` }
  } });

  K.add({ cards: {
    "pb13-mse": { lesson: "PB1.3", kind: "predict", concepts: ["ml-mse"], vary: function (r) {
      var m = 1 + r(4), c = r(6), e = [r(4) - 2, 1 + r(3), -r(3), pick(r, [-1, 1, 2])];
      var y = e.map(function (d, i) { return m * (i + 1) + c + d; });
      return { prompt: "What does this print?", src: "import numpy as np\n\nx = np.array([1, 2, 3, 4])\ny = np.array([" + y.join(", ") + "])\nresidual = y - (" + m + " * x + " + c + ")\nprint(residual)\nprint((residual ** 2).mean())", why: "True minus predicted, then the mean of the squares." }; } },
    "pb13-line": { lesson: "PB1.3", kind: "write", concepts: ["ml-linear"], vary: function (r) {
      /* 0, 1, 2, 3 with an error pattern that leaves the best line alone: 1, -1, -1, 1 */
      var one = function () { var m = pick(r, [-3, -2, 2, 3, 4, 5]), c = 5 + r(20), k = 1 + r(3); return { stdin: "0 1 2 3\n" + [1, -1, -1, 1].map(function (s, i) { return m * i + c + s * k; }).join(" "), out: m.toFixed(2) + "\n" + c.toFixed(2) }; };
      return { prompt: "The first line is x values and the second y values. Print the slope and then the intercept of the best-fitting line, to 2 decimal places.", starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\n",
        cases: [one(), one()], answer: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nA = np.column_stack([x, np.ones(len(x))])\nw, *_ = np.linalg.lstsq(A, y, rcond=None)\nfor v in w:\n    print(f\"{v:.2f}\")" }; } },
    "pb13-r2": { lesson: "PB1.3", kind: "write", concepts: ["ml-mse"], vary: function (r) {
      var one = function () { var y = [2, 4, 6, 8].map(function (v) { return v + r(4) * 5; }), g = y.map(function (v) { return v + r(5) - 2; });
        var mean = y.reduce(function (a, b) { return a + b; }) / 4, left = 0, start = 0; y.forEach(function (v, i) { left += (v - g[i]) * (v - g[i]); start += (v - mean) * (v - mean); });
        var v = 1 - left / start, edge = Math.abs(v * 1000 - Math.round(v * 1000 / 10) * 10);
        return edge > 4.8 && edge < 5.2 ? { stdin: "2 4 6 8\n2 4 6 6", out: "0.80" } : { stdin: y.join(" ") + "\n" + g.join(" "), out: v.toFixed(2) }; };
      return { prompt: "The first line is the true values and the second the guesses. Print R² to 2 decimal places.", starter: "import numpy as np\n\ny = np.array(input().split(), dtype=float)\nguess = np.array(input().split(), dtype=float)\n",
        cases: [one(), one()], answer: "import numpy as np\n\ny = np.array(input().split(), dtype=float)\nguess = np.array(input().split(), dtype=float)\nleft = ((y - guess) ** 2).sum()\nstart = ((y - y.mean()) ** 2).sum()\nprint(f\"{1 - left / start:.2f}\")" }; } }
  } });

  /* ================================================================
     PB1.4 Gradient descent
     ================================================================ */
  K.add({ concepts: {
    "ml-gradient": { name: "The gradient", lesson: "PB1.4", about: "which way is up, worked out and checked" },
    "ml-descent": { name: "Gradient descent", lesson: "PB1.4", about: "small steps downhill, and how big a step" }
  } });

  K.lesson("PB1.4", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Linear regression has a formula for its best weights. Almost no other model does.",
        "**Gradient descent** needs no formula for the answer. It needs only the slope of the error where you are now.",
        "Every neural network, and every language model, is trained this way."
      ] },
      page("Core idea"),
      { ul: [
        "Picture the error as a valley, and yourself in fog on its side.",
        "Feel which way the ground slopes. Take a small step down. Repeat."
      ] },
      run("walk", "down one curve, lowest at w = 3", P`
def loss(w):
    return (w - 3) ** 2


def gradient(w):
    return 2 * (w - 3)      # differentiate the line above


w = 0.0
rate = 0.1
for step in range(1, 31):
    w = w - rate * gradient(w)
    if step in (1, 2, 3, 10, 30):
        print(f"step {step:2}: w = {w:.3f}  loss = {loss(w):.4f}")`),
      { ul: [
        "The **loss** is the number we want small.",
        "The **gradient** is its slope. Negative here means the loss falls as `w` grows, so we should go right.",
        "`w = w - rate * gradient(w)` always heads downhill: the minus sign turns the slope round.",
        "Near the bottom the slope is gentle, so the steps shrink by themselves."
      ] },
      page("Rules"),
      { ul: [
        "One step: work out **every** gradient at the current weights, then change every weight.",
        "The **learning rate** sets the size of the step. You choose it; training does not.",
        "Too small: safe but slow. Too big: each step jumps over the valley and lands higher up."
      ] },
      { h: "The gradient of the mean squared error" },
      { p: "Take the line `guess = w * x + b`, and one example with `error = guess - y`." },
      { ul: [
        "Its loss is `error ** 2`.",
        "Differentiate the square: `2 * error`, times how fast the error itself changes.",
        "The error changes by `x` for each unit of `w`. So the slope for `w` is `2 * error * x`.",
        "It changes by 1 for each unit of `b`. So the slope for `b` is `2 * error`.",
        "The loss is the mean over all the examples, and so are the gradients."
      ] },
      run("line", "the line from PB1.3, by walking", P`
import numpy as np

x = np.array([1.0, 2, 3, 4, 5])
y = np.array([52.0, 55, 61, 64, 68])

w, b, rate = 0.0, 0.0, 0.05
for step in range(1500):
    error = w * x + b - y
    dw = (2 * error * x).mean()
    db = (2 * error).mean()
    w -= rate * dw
    b -= rate * db
print(f"w = {w:.2f}, b = {b:.2f}")`),
      { ul: [ "The formula gave 4.10 and 47.70. Same line, no formula." ] },
      page("Variations"),
      { h: "Three learning rates" },
      run("rates", "ten steps each, from w = 0", P`
def descend(rate):
    w = 0.0
    for _ in range(10):
        w -= rate * 2 * (w - 3)
    return w


for rate in [0.01, 0.3, 1.1]:
    print(f"rate {rate}: w = {descend(rate):.2f}")`),
      { ul: [
        "0.01 is still far from 3. 0.3 is there.",
        "1.1 has **diverged**: every step lands further away than the last."
      ] },
      { h: "Many weights at once" },
      run("matrix", "one gradient a weight, in one line", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(200, 3))
y = X @ np.array([2.0, -1.0, 0.5]) + 4 + rng.normal(0, 0.3, 200)
A = np.column_stack([X, np.ones(200)])

w = np.zeros(4)
for step in range(200):
    error = A @ w - y                      # (200,)
    grad = 2 / len(y) * A.T @ error        # (4,)
    w -= 0.1 * grad

exact, *_ = np.linalg.lstsq(A, y, rcond=None)
print("descent:", np.round(w, 2))
print("lstsq:  ", np.round(exact, 2))`),
      text("why A.T: each weight needs its own column times the errors", P`
 A.T    @  error   ->  gradient
(4, n)  @  (n,)    ->  (4,)`),
      { h: "Check a gradient" },
      run("check", "nudge each weight and measure", P`
import numpy as np

rng = np.random.default_rng(1)
A = rng.normal(size=(20, 3))
y = rng.normal(size=20)
w = np.array([0.5, -1.0, 2.0])


def loss(w):
    return ((A @ w - y) ** 2).mean()


formula = 2 / len(y) * A.T @ (A @ w - y)
measured = np.zeros(3)
h = 1e-5
for i in range(3):
    nudge = np.zeros(3)
    nudge[i] = h
    measured[i] = (loss(w + nudge) - loss(w - nudge)) / (2 * h)
print("formula: ", np.round(formula, 3))
print("measured:", np.round(measured, 3))`),
      { ul: [
        "This is a **finite difference**: the change in the loss over a tiny change in one weight.",
        "It is far too slow to train with. It is the best way to find a mistake in your formula."
      ] },
      { h: "Scaling the features" },
      run("scaling", "steps until the loss is within 1% of the best", P`
import numpy as np

rng = np.random.default_rng(0)
size = rng.uniform(30, 120, 100)
rooms = rng.integers(1, 6, 100)
y = 3 * size + 20 * rooms + 40 + rng.normal(0, 10, 100)


def steps(X, rate):
    A = np.column_stack([X, np.ones(100)])
    best = ((A @ np.linalg.lstsq(A, y, rcond=None)[0] - y) ** 2).mean()
    w = np.zeros(3)
    for step in range(1, 5001):
        error = A @ w - y
        w -= rate * 2 / 100 * A.T @ error
        if (error ** 2).mean() < best * 1.01:
            return step
    return "more than 5000"


X = np.column_stack([size, rooms])
Z = (X - X.mean(axis=0)) / X.std(axis=0)
print("raw, rate 0.0001:      ", steps(X, 0.0001))
print("standardised, rate 0.1:", steps(Z, 0.1))`),
      { ul: [
        "Raw sizes are large, so their gradient is large, and only a tiny rate avoids divergence.",
        "That rate is hopeless for the other weights. Standardised, one rate suits them all."
      ] },
      { h: "Stop when it stops improving" },
      run("stop", "a limit as well, in case it never does", P`
w, last = 0.0, float("inf")
for step in range(1, 1001):
    w -= 0.1 * 2 * (w - 3)
    loss = (w - 3) ** 2
    if last - loss < 1e-6:
        break
    last = loss
print(f"stopped after {step} steps at w = {w:.3f}")`),
      { h: "Mini-batches" },
      run("batches", "a few rows for each step", P`
import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(size=1000)
y = 3 * x + 2 + rng.normal(0, 0.5, 1000)

w, b = 0.0, 0.0
for epoch in range(1, 4):
    order = rng.permutation(1000)
    for start in range(0, 1000, 50):
        rows = order[start:start + 50]
        error = w * x[rows] + b - y[rows]
        w -= 0.05 * (2 * error * x[rows]).mean()
        b -= 0.05 * (2 * error).mean()
    print(f"epoch {epoch}: w = {w:.2f}, b = {b:.2f}")`),
      { ul: [
        "A **batch** of 50 gives a rough gradient, twenty times cheaper than the full one.",
        "One pass over all the rows is an **epoch**. Here each epoch is 20 steps.",
        "The path wobbles. It still gets there, and huge data sets leave no other choice."
      ] },
      page("Pitfalls"),
      { h: "A bracket left open — SyntaxError" },
      run("pit-bracket", "Python reports where it opened", P`
w = 0.0
for _ in range(10):
    w -= 0.1 * (2 * (w - 3)
print(w)`),
      { h: "Plus instead of minus" },
      run("pit-plus", "uphill, faster and faster", P`
w = 0.0
for step in range(1, 5):
    w += 0.1 * 2 * (w - 3)
    print(f"{w:.2f}", end="  ")
print("the lowest point is 3")`),
      { h: "A rate that is too big" },
      run("pit-rate", "a loss that grows is the sign", P`
import numpy as np

x = np.array([1.0, 2, 3, 4, 5])
y = 2 * x
w = 0.0
for step in range(5):
    error = w * x - y
    print(f"loss {(error ** 2).mean():.1f}")
    w -= 0.1 * (2 * error * x).mean()`),
      { h: "The second gradient sees the new weight" },
      run("pit-order", "work out both first, then change both", P`
x, y, rate = 2.0, 10.0, 0.1

w, b = 0.0, 0.0
w -= rate * 2 * (w * x + b - y) * x
b -= rate * 2 * (w * x + b - y)        # w has already moved
print(f"mixed:    w = {w:.1f}, b = {b:.1f}")

w, b = 0.0, 0.0
error = w * x + b - y
w, b = w - rate * 2 * error * x, b - rate * 2 * error
print(f"together: w = {w:.1f}, b = {b:.1f}")`),
      { h: "The missing .T — ValueError" },
      run("pit-transpose", "four columns against twenty errors", P`
import numpy as np

A = np.ones((20, 4))
error = np.ones(20)
print(A @ error)`),
      page("Connections"),
      { ul: [
        "**Back:** PB1.3 for the loss, PB1.2 for standardising.",
        "**Maths:** differentiation and the chain rule. A gradient of 0 marks a stationary point. For this loss there is one, and it is the minimum.",
        "**Next:** PB1.5 changes the model and the loss. The loop stays the same.",
        "**Later:** PB1.10 finds the gradients of a whole network."
      ] },
      page("Good practice"),
      { ul: [
        "Print the loss every so often. It should fall, quickly and then slowly.",
        "Try rates a factor of ten apart: 1, 0.1, 0.01. Keep the largest that falls smoothly.",
        "Standardise first.",
        "Check a new gradient with finite differences once, on a small example."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A few steps down* and *Fit by walking*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["one step", "`w -= rate * grad`"],
        ["the gradient of MSE for w", "`(2 * error * x).mean()`"],
        ["and for b", "`(2 * error).mean()`"],
        ["for every weight", "`2 / n * A.T @ (A @ w - y)`"],
        ["a check on weight i", "`(loss(w + nudge) - loss(w - nudge)) / (2 * h)`"],
        ["batches", "`order[start:start + size]` of a new shuffle each epoch"],
        ["loss grows", "make the rate smaller; check the sign"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
w = 10.0
for _ in range(2):
    w -= 0.5 * 2 * (w - 4)
    print(w)`, why: "The gradient at 10 is 12, and half of it is 6: straight to the bottom. There the slope is 0.", concepts: ["ml-descent"] },
        { id: "p2", src: P`
import numpy as np
x = np.array([1.0, 2.0])
y = np.array([3.0, 5.0])
error = 0 * x + 0 - y
print((2 * error * x).mean(), (2 * error).mean())`, why: "The errors are -3 and -5. Both gradients are negative, so both weights will grow.", concepts: ["ml-gradient"] },
        { id: "p3", src: P`
w = 1.0
for _ in range(3):
    w -= 1.5 * 2 * w
    print(w)`, why: "The loss is w², lowest at 0. The rate is too big, so each step lands twice as far away on the other side.", concepts: ["ml-descent"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the gradient has one number a weight.", src: "import numpy as np\n\nA = np.array([[1.0, 1], [2.0, 1], [3.0, 1]])\ny = np.array([3.0, 5, 7])\nw = np.zeros(2)\ngrad = 2 / 3 * A@@ @ (A @ w - y)\nprint(np.round(grad, 2))", out: "[-22.67 -10.  ]", answer: ".T", concepts: ["ml-gradient"] } ],
      bug: [ { id: "b1", q: "It should walk to the bottom and print 3.00.", src: "w = 0.0\nfor _ in range(100):\n    w = w + 0.1 * 2 * (w - 3)\nprint(f\"{w:.2f}\")", out: "3.00", fixedText: "prints 3.00", why: "The gradient points uphill, so take it away: `w - 0.1 * ...`.", concepts: ["ml-descent"] } ]
    },
    flashcards: [
      ["One step of gradient descent?", "`w -= rate * gradient`"],
      ["Why minus?", "The gradient points uphill."],
      ["The learning rate is too big. What do you see?", "The loss goes up: it diverges."],
      ["The gradient of MSE for `w` in `w * x + b`?", "The mean of `2 * error * x`, with error = guess - y."],
      ["Why check with finite differences?", "To find a mistake in the gradient formula."],
      ["Why standardise first?", "One learning rate then suits every weight."],
      ["An epoch?", "One pass over all the training rows."]
    ],
    quiz: [
      { q: "The gradient at the current `w` is -6. The next `w` will be…", opts: ["larger", "smaller", "the same", "zero, since the slope is negative"], ans: 0, why: "Taking away a negative number adds." },
      { q: "The loss prints 40, 90, 210, 480. First thing to try?", opts: ["More steps, because it is still moving", "A larger batch", "A new seed", "A smaller learning rate"], ans: 3, why: "A growing loss is what divergence looks like." },
      { q: "A mini-batch step uses…", opts: ["one weight only", "some of the rows", "all the rows, but only some of the features", "the test rows"], ans: 1, why: "A rough gradient from a few rows, and many more steps." },
      { q: "`A` is (500, 8) and `error` is (500,). The gradient is…", opts: ["`A @ error`, 500 numbers", "`error @ error`, 1 number", "`A.T @ error`, 8 numbers", "`A * error`, 4,000 numbers"], ans: 2, why: "One number for each of the 8 weights." }
    ]
  });

  K.add({ tasks: {
    "PB1.4-steps": { lesson: "PB1.4", title: "A few steps down", tier: "warm-up", minutes: 12, concepts: ["ml-descent"], requires: ["py-for", "py-fstring"],
      statement: ["The loss is `(w - t) ** 2 + 1`. One line gives `t`, the starting `w`, the learning rate and the number of steps.", "After each step print `w` and the loss there, both to three decimal places. Then print `closer` if the last `w` is nearer to `t` than the start was, else `diverged`."],
      starter: "t, w, rate, steps = input().split()\nt, w, rate, steps = float(t), float(w), float(rate), int(steps)\n",
      examples: [{ stdin: "3 0 0.1 3", out: "0.600 6.760\n1.080 4.686\n1.464 3.359\ncloser" }],
      hidden: [{ stdin: "2 1 1.5 3", out: "4.000 5.000\n-2.000 17.000\n10.000 65.000\ndiverged" }, { stdin: "-1 4 0.5 2", out: "-1.000 1.000\n-1.000 1.000\ncloser" }],
      hints: ["The + 1 moves the curve up but does not change its slope: the gradient is 2 * (w - t).", "w -= rate * 2 * (w - t), then print w and the loss.", "Keep the start in its own name, and compare abs(w - t) with abs(start - t)."],
      answer: P`
t, w, rate, steps = input().split()
t, w, rate, steps = float(t), float(w), float(rate), int(steps)
start = w
for _ in range(steps):
    w -= rate * 2 * (w - t)
    print(f"{w:.3f} {(w - t) ** 2 + 1:.3f}")
print("closer" if abs(w - t) < abs(start - t) else "diverged")` },
    "PB1.4-fit": { lesson: "PB1.4", title: "Fit by walking", tier: "core", minutes: 20, concepts: ["ml-gradient", "ml-descent"], requires: ["ml-mse"],
      statement: ["Three lines: the x values, the y values, then a learning rate and a number of steps.", "Start with `w = 0` and `b = 0`, and take that many steps down the mean squared error of `w * x + b`, using every point in each step. Change both together.", "Print `start L` (the loss before any step), then `w W`, `b B` and `end L`, all to three decimal places."],
      starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nrate, steps = input().split()\nrate, steps = float(rate), int(steps)\n",
      examples: [{ stdin: "1 2 3 4 5\n52 55 61 64 68\n0.05 100", out: "start 3634.000\nw 6.278\nb 39.838\nend 11.629" }],
      hidden: [{ stdin: "0 1 2\n1 3 5\n0.1 1", out: "start 11.667\nw 0.867\nb 0.600\nend 3.207" }, { stdin: "1 2\n3 3\n0.1 2", out: "start 9.000\nw 1.170\nb 0.810\nend 0.531" }],
      rules: [avoid(/lstsq|polyfit/, "Walk there: no ready-made fit.")],
      hints: ["error = w * x + b - y, at the top of the loop.", "dw = (2 * error * x).mean() and db = (2 * error).mean(), both before you change anything.", "Write loss(w, b) once, and call it before and after the loop."],
      answer: P`
import numpy as np

x = np.array(input().split(), dtype=float)
y = np.array(input().split(), dtype=float)
rate, steps = input().split()
rate, steps = float(rate), int(steps)


def loss(w, b):
    return ((w * x + b - y) ** 2).mean()


w, b = 0.0, 0.0
print(f"start {loss(w, b):.3f}")
for _ in range(steps):
    error = w * x + b - y
    dw = (2 * error * x).mean()
    db = (2 * error).mean()
    w -= rate * dw
    b -= rate * db
print(f"w {w:.3f}")
print(f"b {b:.3f}")
print(f"end {loss(w, b):.3f}")` }
  } });

  K.add({ cards: {
    "pb14-step": { lesson: "PB1.4", kind: "predict", concepts: ["ml-descent"], vary: function (r) {
      var t = 1 + r(9), w = t + pick(r, [-8, -4, 4, 8]), rate = pick(r, ["0.25", "0.5", "0.125", "1.0"]);
      return { prompt: "What does this print?", src: "w = " + w + ".0\nfor _ in range(2):\n    w -= " + rate + " * 2 * (w - " + t + ")\n    print(w)", why: "Each step takes away the rate times the slope, 2 * (w - " + t + ")." }; } },
    "pb14-grad": { lesson: "PB1.4", kind: "write", concepts: ["ml-gradient"], vary: function (r) {
      var one = function () { var x = [1 + r(5), 1 + r(5), 2 + r(5), 1 + r(3)], y = some(r, 4, 0, 12), w = r(5) - 1, b = 1 + r(4), dw = 0, db = 0;
        x.forEach(function (v, i) { var e = w * v + b - y[i]; dw += 2 * e * v; db += 2 * e; });
        return { stdin: x.join(" ") + "\n" + y.join(" ") + "\n" + w + " " + b, out: (dw / 4).toFixed(2) + "\n" + (db / 4).toFixed(2) }; };
      return { prompt: "The lines are x values, y values, then `w` and `b`. For the mean squared error of `w * x + b`, print its gradient for w, then for b, to 2 decimal places.", starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nw, b = map(float, input().split())\n",
        cases: [one(), one()], answer: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nw, b = map(float, input().split())\nerror = w * x + b - y\nprint(f\"{(2 * error * x).mean():.2f}\")\nprint(f\"{(2 * error).mean():.2f}\")" }; } }
  } });

  /* ================================================================
     PB1.5 Logistic regression
     ================================================================ */
  K.add({ concepts: {
    "ml-sigmoid": { name: "Scores to probabilities", lesson: "PB1.5", about: "sigmoid, log-odds, softmax, the threshold" },
    "ml-entropy": { name: "Cross-entropy", lesson: "PB1.5", about: "the loss for a probability, and its gradient" }
  } });

  K.lesson("PB1.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Now the label is yes or no: passed, spam, ill.",
        "You want more than a yes. You want *how sure*: a probability from 0 to 1.",
        "A straight line cannot give that, because it never stops at 0 or 1."
      ] },
      run("line", "a line fitted to 0s and 1s", P`
import numpy as np

# made-up data: hours revised, passed or not
x = np.array([1.0, 2, 3, 4, 5, 6, 7, 20])
y = np.array([0, 0, 0, 1, 0, 1, 1, 1])
A = np.column_stack([x, np.ones(8)])
w, *_ = np.linalg.lstsq(A, y, rcond=None)
for hours in [0, 6, 20]:
    print(hours, "hours:", round(w[0] * hours + w[1], 2))`),
      { ul: [ "1.22 is not a probability. And one student with 20 hours has flattened the line, so 6 hours looks like a coin toss." ] },
      page("Core idea"),
      { ul: [
        "Work out a **score** as before: `w * x + b`. It can be any number.",
        "Squash it into 0 to 1 with the **sigmoid**: `1 / (1 + e^-score)`."
      ] },
      run("sigmoid", "an S-shaped curve", P`
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


for z in [-6, -2, 0, 2, 6]:
    p = sigmoid(z)
    print(f"{z:3} {p:.3f} " + "#" * round(p * 40))`),
      { ul: [
        "A score of 0 is a probability of 0.5. The curve is symmetrical about that point.",
        "Far out it flattens: it gets close to 0 and 1 and never reaches them."
      ] },
      text("logistic regression, whole", P`
features  ->  score = w * x + b  ->  p = sigmoid(score)  ->  yes if p >= 0.5`),
      page("Rules"),
      { ul: [
        "Labels are **0 and 1**. `p` is the probability of a 1.",
        "The loss is **cross-entropy**: minus the log of the probability you gave to what really happened.",
        "The gradient is simple: `error = p - y`, then `(error * x).mean()` for `w` and `error.mean()` for `b`.",
        "There is no formula for the best weights. Train with gradient descent."
      ] },
      run("entropy", "sure and wrong costs most", P`
import numpy as np

for p in [0.99, 0.9, 0.5, 0.1, 0.01]:
    print(f"gave the truth {p:4}: loss {-np.log(p):.3f}")`),
      run("train", "the loop from PB1.4, two lines changed", P`
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def loss(p, y):
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()


x = np.array([1.0, 2, 3, 4, 5, 6, 7, 8])
y = np.array([0, 0, 0, 1, 0, 1, 1, 1])

w, b = 0.0, 0.0
for step in range(5001):
    p = sigmoid(w * x + b)
    if step in (0, 100, 5000):
        print(f"step {step:4}: loss {loss(p, y):.3f}")
    error = p - y
    dw, db = (error * x).mean(), error.mean()
    w -= 0.1 * dw
    b -= 0.1 * db

print(f"w = {w:.2f}, b = {b:.2f}")
for hours in [2, 4, 6]:
    print(hours, "hours:", round(sigmoid(w * hours + b), 2))`),
      { ul: [
        "Before training every probability is 0.5, and the loss is 0.693, which is `ln 2`. Check that your own training starts there.",
        "`y * log(p) + (1 - y) * log(1 - p)` picks one of the two logs: when `y` is 1 the second part is 0."
      ] },
      page("Variations"),
      { h: "The decision boundary" },
      run("boundary", "where the score is 0", P`
w, b = 1.27, -5.7

print("changes over at", round(-b / w, 2), "hours")
for hours in [4, 5]:
    print(hours, "yes" if w * hours + b >= 0 else "no")`),
      { ul: [
        "`p >= 0.5` and `score >= 0` are the same test.",
        "With two features the boundary is a straight line across the graph. With more it is a flat plane. Logistic regression cannot bend it."
      ] },
      { h: "What a weight says: log-odds" },
      run("odds", "one more hour multiplies the odds", P`
import numpy as np

w, b = 1.27, -5.7
odds = []
for hours in [4, 5, 6]:
    p = 1 / (1 + np.exp(-(w * hours + b)))
    odds.append(p / (1 - p))
    print(f"{hours} hours: p = {p:.2f}, odds = {odds[-1]:.2f}, "
          f"log-odds = {np.log(odds[-1]):.2f}")
print(f"each time times {odds[1] / odds[0]:.2f}, which is e to the {w}")`),
      { ul: [ "**Odds** are p against 1 - p. The score *is* the log of the odds, and each unit of `x` adds `w` to it." ] },
      { h: "Moving the threshold" },
      run("threshold", "catch more, or accuse fewer", P`
import numpy as np

# made-up: the model's probability of spam, and the truth
p = np.array([0.95, 0.80, 0.65, 0.45, 0.40, 0.30, 0.20, 0.05])
spam = np.array([1, 1, 0, 1, 0, 1, 0, 0])
for limit in [0.25, 0.5, 0.9]:
    said = p >= limit
    caught = (said & (spam == 1)).sum()
    wrongly = (said & (spam == 0)).sum()
    print(f"limit {limit}: caught {caught} of 4, wrongly accused {wrongly}")`),
      { ul: [ "0.5 is only a habit. Choose it from what each kind of mistake costs. PB2.3 does this properly." ] },
      { h: "Check the gradient" },
      run("check", "p - y really is the slope", P`
import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(size=30)
y = (x + rng.normal(size=30) > 0).astype(float)


def loss(w, b):
    p = 1 / (1 + np.exp(-(w * x + b)))
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()


w, b, h = 0.7, -0.2, 1e-5
error = 1 / (1 + np.exp(-(w * x + b))) - y
print(f"formula:  {(error * x).mean():.4f} {error.mean():.4f}")
dw = (loss(w + h, b) - loss(w - h, b)) / (2 * h)
db = (loss(w, b + h) - loss(w, b - h)) / (2 * h)
print(f"measured: {dw:.4f} {db:.4f}")`),
      { h: "More than two classes: softmax" },
      run("softmax", "one score a class, probabilities that add to 1", P`
import numpy as np


def softmax(scores):
    e = np.exp(scores - scores.max())
    return e / e.sum()


p = softmax(np.array([2.0, 1.0, -1.0]))
print(np.round(p, 3), "sum", round(p.sum(), 3))
print("class", p.argmax())
print("loss if the answer is class 1:", round(-np.log(p[1]), 3))`),
      { ul: [
        "Raise e to each score, then divide by the total. The biggest score gets the biggest share.",
        "Taking away the largest score first changes nothing, and keeps `exp` from overflowing.",
        "The loss is still minus the log of what the true class was given."
      ] },
      page("Pitfalls"),
      { h: "= where == was meant — SyntaxError" },
      run("pit-equals", "one = stores, two compare", P`
p = 0.8
if p = 0.8:
    print("likely")`),
      { h: "log of 0 — ValueError, or a nan loss in NumPy" },
      run("pit-log", "clip the probability first", P`
import math

import numpy as np

p = np.array([1.0, 0.3])
y = np.array([1, 0])
safe = np.clip(p, 1e-12, 1 - 1e-12)
print(f"clipped: {-(y * np.log(safe) + (1 - y) * np.log(1 - safe)).mean():.3f}")
with np.errstate(all="ignore"):
    print("not clipped:", -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean())
print(math.log(0))`),
      { h: "Brackets missing from the sigmoid" },
      run("pit-sigmoid", "1 / 1, and then + e", P`
import numpy as np

z = 2.0
print(round(1 / 1 + np.exp(-z), 3))
print(round(1 / (1 + np.exp(-z)), 3))`),
      { h: "The threshold used on the score" },
      run("pit-score", "a score of 0.3 is a yes", P`
import numpy as np

score = np.array([-1.0, 0.3, 2.0])
p = 1 / (1 + np.exp(-score))
print("wrong:", score >= 0.5)
print("right:", p >= 0.5)`),
      { h: "Classes that separate perfectly" },
      run("pit-perfect", "the weight never settles", P`
import numpy as np

x = np.array([-2.0, -1, 1, 2])
y = np.array([0, 0, 1, 1])
w = 0.0
for step in range(1, 5001):
    w -= 0.5 * ((1 / (1 + np.exp(-w * x)) - y) * x).mean()
    if step in (50, 500, 5000):
        print(f"step {step}: w = {w:.1f}")`),
      { ul: [ "A larger `w` always makes it a little surer, so it grows for ever. Stop after a fixed number of steps. PB2.4 shows a better cure." ] },
      page("Connections"),
      { ul: [
        "**Back:** PB1.4 for the loop; PB1.1 for accuracy and the baseline.",
        "**Maths:** `e` and `ln`, the laws of logs, and the chain rule. `ln` of a product is a sum, which is why logs of probabilities are added.",
        "**Next:** PB1.6 classifies with no training at all.",
        "**Later:** one neuron in PB1.9 is this model. Softmax and cross-entropy train the language models of PB3."
      ] },
      page("Good practice"),
      { ul: [
        "Standardise the features, as for any gradient descent.",
        "Report the probability as well as the yes or no.",
        "Clip `p` inside the loss, not in the model.",
        "Watch the loss while training, and judge with accuracy on the test rows."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Score, probability, answer* and *Train a yes or no*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["a probability", "`p = 1 / (1 + np.exp(-(X @ w + b)))`"],
        ["the loss", "`-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()`"],
        ["the gradient for w", "`X.T @ (p - y) / n`"],
        ["for b", "`(p - y).mean()`"],
        ["yes or no", "`p >= 0.5`"],
        ["the boundary, one feature", "`-b / w`"],
        ["never log 0", "`np.clip(p, 1e-12, 1 - 1e-12)`"],
        ["several classes", "`e / e.sum()` with `e = np.exp(s - s.max())`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
z = np.array([0.0, 50.0])
print(np.round(1 / (1 + np.exp(-z)), 3))`, why: "A score of 0 is a coin toss; a large one is as good as certain.", concepts: ["ml-sigmoid"] },
        { id: "p2", src: P`
import numpy as np
p = np.array([0.8, 0.4])
y = np.array([1, 0])
print(np.round(y * p + (1 - y) * (1 - p), 2))`, why: "The probability given to what really happened: 0.8 to the yes, and 1 - 0.4 to the no.", concepts: ["ml-entropy"] },
        { id: "p3", src: P`
import numpy as np
score = np.array([-3.0, 0.1, 4.0])
p = 1 / (1 + np.exp(-score))
print((p >= 0.5).sum())`, why: "p is at least 0.5 exactly when the score is at least 0.", concepts: ["ml-sigmoid"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap with the error the gradient uses.", src: "import numpy as np\n\nx = np.array([1.0, 2.0])\ny = np.array([0, 1])\np = np.array([0.5, 0.5])\nprint(((@@) * x).mean())", out: "-0.25", answer: "p - y", concepts: ["ml-entropy"] } ],
      bug: [ { id: "b1", q: "It should print 0.5 for a score of 0.", src: "import numpy as np\n\n\ndef sigmoid(z):\n    return 1 / 1 + np.exp(-z)\n\n\nprint(float(sigmoid(0)))", out: "0.5", fixedText: "prints 0.5", why: "Division comes before addition: `1 / (1 + np.exp(-z))`.", concepts: ["ml-sigmoid"] } ]
    },
    flashcards: [
      ["The sigmoid?", "`1 / (1 + e^-z)`: any score to a number between 0 and 1."],
      ["`sigmoid(0)`?", "0.5"],
      ["Cross-entropy for one example?", "Minus the log of the probability given to the true class."],
      ["The gradient for `w`?", "The mean of `(p - y) * x`."],
      ["What is the score, in terms of odds?", "The log of p / (1 - p)."],
      ["Where is the decision boundary?", "Where the score is 0, so p is 0.5."],
      ["What does softmax do?", "Turns one score a class into probabilities that add to 1."]
    ],
    quiz: [
      { q: "The model gives 0.01 to something that then happens. The loss for it is…", opts: ["about 0.01", "0", "large", "negative, because it was wrong"], ans: 2, why: "-ln 0.01 is about 4.6. Sure and wrong costs most." },
      { q: "Lowering the threshold from 0.5 to 0.2 makes a spam filter…", opts: ["catch more spam, and accuse more good messages", "more accurate in every way, on any set of messages", "need training again", "catch less spam"], ans: 0, why: "More messages are called spam, right ones and wrong ones." },
      { q: "Why not fit a straight line to the 0s and 1s?", opts: ["lstsq cannot take whole numbers", "It needs more data than logistic regression does", "The line would be flat", "Its answers go below 0 and above 1"], ans: 3, why: "They cannot be read as probabilities." },
      { q: "Three scores go into softmax. The answers…", opts: ["are each 0 or 1", "add up to 1", "are the scores in order", "are each more than a third, since there are three"], ans: 1, why: "Each is a share of the total." }
    ]
  });

  K.add({ tasks: {
    "PB1.5-answer": { lesson: "PB1.5", title: "Score, probability, answer", tier: "warm-up", minutes: 12, concepts: ["ml-sigmoid"], requires: ["ml-matrix"],
      statement: ["The first line is the weights, the second is `b`, and the third is a threshold. Each later line is one example's features.", "For each example print its probability to three decimal places, then `yes` if it is at least the threshold, else `no`."],
      starter: "import sys\n\nimport numpy as np\n\nw = np.array(input().split(), dtype=float)\nb = float(input())\nlimit = float(input())\nX = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "1 -2\n0.5\n0.5\n2 1\n0 1\n-0.5 0", out: "0.622 yes\n0.182 no\n0.500 yes" }],
      hidden: [{ stdin: "2\n-1\n0.8\n1\n2\n0", out: "0.731 no\n0.953 yes\n0.269 no" }],
      hints: ["score = X @ w + b gives one score a row.", "p = 1 / (1 + np.exp(-score))", "Loop over p, and compare each with limit, not with 0.5."],
      answer: P`
import sys

import numpy as np

w = np.array(input().split(), dtype=float)
b = float(input())
limit = float(input())
X = np.array([line.split() for line in sys.stdin], dtype=float)
p = 1 / (1 + np.exp(-(X @ w + b)))
for value in p:
    print(f"{value:.3f}", "yes" if value >= limit else "no")` },
    "PB1.5-train": { lesson: "PB1.5", title: "Train a yes or no", tier: "core", minutes: 25, concepts: ["ml-entropy", "ml-sigmoid"], requires: ["ml-descent", "ml-gradient"],
      statement: ["Three lines: the x values, the labels (0 or 1), then a learning rate and a number of steps.", "Start at `w = 0`, `b = 0`, and train with every point in each step. The loss is the mean cross-entropy.", "Print `start L` and `end L` (the loss before and after), `boundary B` (the x where p is 0.5) and `accuracy A` at a threshold of 0.5. Three decimal places for the first three, two for the last."],
      starter: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nrate, steps = input().split()\nrate, steps = float(rate), int(steps)\n",
      examples: [{ stdin: "1 2 3 4 5 6 7 8\n0 0 0 1 0 1 1 1\n0.1 3000", out: "start 0.693\nend 0.313\nboundary 4.484\naccuracy 0.75" }],
      hidden: [{ stdin: "-2 -1 1 3\n0 0 1 1\n0.5 20", out: "start 0.693\nend 0.070\nboundary 0.033\naccuracy 1.00" }, { stdin: "0 1 2 3 4\n1 1 0 1 0\n0.2 500", out: "start 0.693\nend 0.485\nboundary 2.562\naccuracy 0.60" }],
      hints: ["error = sigmoid(w * x + b) - y, then dw = (error * x).mean() and db = error.mean().", "Write loss(w, b): -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean().", "The score w * x + b is 0 at x = -b / w."],
      answer: P`
import numpy as np

x = np.array(input().split(), dtype=float)
y = np.array(input().split(), dtype=float)
rate, steps = input().split()
rate, steps = float(rate), int(steps)


def predict(w, b):
    return 1 / (1 + np.exp(-(w * x + b)))


def loss(w, b):
    p = np.clip(predict(w, b), 1e-12, 1 - 1e-12)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()


w, b = 0.0, 0.0
print(f"start {loss(w, b):.3f}")
for _ in range(steps):
    error = predict(w, b) - y
    dw, db = (error * x).mean(), error.mean()
    w -= rate * dw
    b -= rate * db
print(f"end {loss(w, b):.3f}")
print(f"boundary {-b / w:.3f}")
print(f"accuracy {((predict(w, b) >= 0.5) == y).mean():.2f}")` }
  } });

  K.add({ cards: {
    "pb15-score": { lesson: "PB1.5", kind: "predict", concepts: ["ml-sigmoid"], vary: function (r) {
      var w = pick(r, [1, 2, 3, -1, -2]), cut = 1 + r(6), xs = [cut - 1 - r(3), cut, cut + 1 + r(3)];
      return { prompt: "What does this print?", src: "import numpy as np\n\nw, b = " + w + ", " + (-w * cut) + "\nfor x in [" + xs.join(", ") + "]:\n    p = 1 / (1 + np.exp(-(w * x + b)))\n    print(x, \"yes\" if p >= 0.5 else \"no\")", why: "p is at least 0.5 exactly when the score, w * x + b, is at least 0. It is 0 at x = " + cut + "." }; } },
    "pb15-loss": { lesson: "PB1.5", kind: "write", concepts: ["ml-entropy"], vary: function (r) {
      var one = function () { var p = [], y = some(r, 4, 0, 1), t = 0; for (var i = 0; i < 4; i++) { p.push((1 + r(9)) / 10); t -= Math.log(y[i] ? p[i] : 1 - p[i]); }
        var v = t / 4, f = v * 1000 - Math.floor(v * 1000); return Math.abs(f - 0.5) < 0.01 ? { stdin: "0.5 0.5\n1 0", out: "0.693" } : { stdin: p.join(" ") + "\n" + y.join(" "), out: v.toFixed(3) }; };
      return { prompt: "The first line is the predicted probabilities of a 1, and the second is the labels. Print the mean cross-entropy to 3 decimal places.", starter: "import numpy as np\n\np = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\n",
        cases: [one(), one()], answer: "import numpy as np\n\np = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\nprint(f\"{-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean():.3f}\")" }; } }
  } });
})();

/* Kurenai OS — data/content/code-pb2b.js
   Code · the Python path, part PB2 "The tools, used honestly", lessons
   PB2.5–PB2.9 (docs/code-plan.md §3.6, docs/python-plan.md).

   The app has Python and NumPy only, so every {run} listing and task does
   the idea in small NumPy or plain Python. PyTorch and scikit-learn are
   shown in {code} blocks whose output was captured by running the program
   shown (torch 2.16.0, scikit-learn 1.10.0, on a CPU). */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function sh(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     PB2.5 PyTorch: tensors and autograd
     ================================================================ */
  K.add({ concepts: {
    "ml-tensor": { name: "Tensors", lesson: "PB2.5", about: "shape, dtype, and the step from NumPy" },
    "ml-autograd": { name: "Autograd", lesson: "PB2.5", about: "record the sums, then walk back with the chain rule" },
    "ml-accumulate": { name: "Gradients add up", lesson: "PB2.5", about: "zero them, and update without recording" }
  } });

  /* the small autograd the listings, tasks and cards share */
  var TINY = P`
class Value:
    """A number that remembers how it was made."""

    def __init__(self, data, parents=(), slopes=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents      # the Values it was made from
        self.slopes = slopes        # its slope with respect to each

    def __add__(self, other):
        other = lift(other)
        return Value(self.data + other.data, (self, other), (1.0, 1.0))

    def __mul__(self, other):
        other = lift(other)
        return Value(self.data * other.data, (self, other),
                     (other.data, self.data))

    def __sub__(self, other):
        return self + lift(other) * -1.0

    def relu(self):
        on = 1.0 if self.data > 0 else 0.0
        return Value(self.data * on, (self,), (on,))

    def backward(self):
        order, seen = [], set()

        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)     # after everything it was made from

        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for p, slope in zip(v.parents, v.slopes):
                p.grad += slope * v.grad


def lift(x):
    return x if isinstance(x, Value) else Value(x)
`;
  var TF = { "tiny.py": TINY };

  K.lesson("PB2.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "In PB1.10 you worked out every gradient of a small network by hand. Add one layer and you must do it all again.",
        "**PyTorch** is a library for building and training networks. It works the gradients out for you, for any sum you can write.",
        "It runs on your own computer (`uv add torch`), not in the app. Here you build the same idea yourself, in about 40 lines of Python."
      ] },
      page("Core idea"),
      { ul: [
        "A **tensor** is PyTorch's array: a grid of numbers with a shape and a type, like a NumPy array.",
        "A tensor can also **remember how it was made**.",
        "So PyTorch can start at the loss and walk back through every step, using the chain rule. That is **autograd**: automatic gradients."
      ] },
      run("hand", "forwards for the loss, backwards for the slopes", P`
w, x, b, y = 2.0, 3.0, 1.0, 10.0

p = w * x           # forwards: keep every step
q = p + b
e = q - y
loss = e * e
print("loss", loss)

de = 2 * e          # backwards: the last step first
dq = de * 1         # e = q - y, so e moves as q does
db = dq * 1
dp = dq * 1
dw = dp * x         # p = w * x, so p moves x times as fast as w
print("dw", dw, "db", db)`),
      { code: { lang: "python", cap: "PyTorch does the backwards half (your own computer)", src: P`
import torch

w = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(1.0, requires_grad=True)
x, y = torch.tensor(3.0), torch.tensor(10.0)

loss = (w * x + b - y) ** 2
loss.backward()
print(loss.item())
print(w.grad, b.grad)
print(x.grad)` } },
      sh("output", "9.0\ntensor(-18.) tensor(-6.)\nNone"),
      { ul: [
        "`requires_grad=True` says: I will want the slope for this one.",
        "`loss.backward()` works out the slopes. Each lands in its own tensor's `.grad`.",
        "`x` did not ask, so it has none.",
        "`.item()` turns a tensor holding one number into a plain Python number."
      ] },
      page("Rules"),
      { ul: [
        "Weights must be **floats**. A whole-number tensor cannot have a gradient.",
        "PyTorch's usual type is `float32`: half the memory of NumPy's `float64`, and about 7 significant digits.",
        "`backward()` starts from **one number**, the loss.",
        "`.grad` has the same shape as its tensor.",
        "`.grad` is **added to**, never replaced. Set it to zero before the next `backward()`.",
        "Change weights inside `with torch.no_grad():`, so the change itself is not recorded."
      ] },
      run("types", "the two things to check about any array", P`
import numpy as np

a = np.array([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
small = a.astype(np.float32)
print(a.shape, a.dtype, a.nbytes)
print(small.shape, small.dtype, small.nbytes)
print(f"{np.float32(0.1):.10f}")`),
      page("Variations"),
      { h: "Tensors beside arrays" },
      { code: { lang: "python", cap: "mostly the NumPy you know", src: P`
import numpy as np
import torch

a = torch.tensor([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
print(a.shape, a.dtype)
print(a.mean(dim=0))
print(a @ torch.tensor([1.0, 0.0, 1.0]))
print(a.reshape(3, -1).shape)

from_np = torch.from_numpy(np.array([1.0, 2.0]))
print(from_np.dtype, from_np.float().dtype)
print(torch.tensor([1, 2, 3]).dtype)
print(a.numpy().sum())` } },
      sh("output", "torch.Size([2, 3]) torch.float32\ntensor([2.5000, 3.5000, 4.5000])\ntensor([ 4., 10.])\ntorch.Size([3, 2])\ntorch.float64 torch.float32\ntorch.int64\n21.0"),
      { ul: [
        "`dim=0` is NumPy's `axis=0`.",
        "A tensor made from a NumPy array keeps `float64`. Call `.float()` to get `float32`, or it will not mix with the weights.",
        "Whole numbers become `int64`. That is the right type for class labels."
      ] },
      { h: "Remember how it was made" },
      run("remember", "a number that keeps its parents", P`
class Value:
    def __init__(self, data, parents=(), slopes=()):
        self.data = data
        self.parents = parents
        self.slopes = slopes

    def __mul__(self, other):
        return Value(self.data * other.data, (self, other),
                     (other.data, self.data))


w, x = Value(2.0), Value(3.0)
p = w * x
print(p.data)
print([v.data for v in p.parents], p.slopes)`),
      { ul: [
        "`__mul__` is what `*` calls (PY2.7). In C# this is overloading an operator.",
        "For `p = w * x`, the slope with respect to `w` is `x`, and with respect to `x` is `w`. Both are known the moment the product is made."
      ] },
      { h: "The whole thing" },
      { ul: [
        "`tiny.py` sits beside the listings below. This is all of it:"
      ] },
      { code: { lang: "python", cap: "tiny.py", src: TINY } },
      { ul: [
        "Each operation returns a new `Value` with its parents and slopes.",
        "`backward` lists the values so that each one comes after its parents, then goes through the list in **reverse**.",
        "At each value: parent's gradient += slope × own gradient. That line is the chain rule."
      ] },
      run("tiny", "the same answer as by hand", P`
from tiny import Value

w, b = Value(2.0), Value(1.0)
e = w * 3.0 + b - 10.0
loss = e * e
loss.backward()
print(loss.data, w.grad, b.grad)`, "", TF),
      { h: "Check it against finite differences" },
      run("check", "nudge each input and measure the change", P`
from tiny import Value


def f(a, b, c):
    return ((a * b + c) * a - b * c).relu() + a * c


at = [1.5, -2.0, 4.0]
values = [Value(v) for v in at]
f(*values).backward()

h = 1e-5
for i, name in enumerate("abc"):
    up, down = list(at), list(at)
    up[i] += h
    down[i] -= h
    slope = (f(*map(Value, up)).data - f(*map(Value, down)).data) / (2 * h)
    print(name, f"autograd {values[i].grad:.3f}  measured {slope:.3f}")`, "", TF),
      { ul: [ "Two routes to the same number that share no code. This is how you test an autograd." ] },
      { h: "One value used twice" },
      run("twice", "both paths count, so their slopes add", P`
from tiny import Value

x = Value(3.0)
y = x * x + x           # slope is 2x + 1
y.backward()
print(y.data, x.grad)`, "", TF),
      { ul: [ "This is why the rule is `+=`. With `=`, the second path would wipe out the first." ] },
      { h: "Gradients add up between calls" },
      run("adds", "the same loss twice, then with a reset", P`
from tiny import Value

w = Value(2.0)
for turn in range(2):
    (w * 5.0).backward()
    print("no reset", w.grad)

w.grad = 0.0
(w * 5.0).backward()
print("reset   ", w.grad)`, "", TF),
      { code: { lang: "python", cap: "PyTorch does exactly this", src: P`
import torch

w = torch.tensor(2.0, requires_grad=True)
(w * 5).backward()
(w * 5).backward()
print(w.grad)

w.grad.zero_()
(w * 5).backward()
print(w.grad)

with torch.no_grad():
    w -= 0.1 * w.grad       # changed in place, not recorded
print(w)
print((w * 5).requires_grad, (w.detach() * 5).requires_grad)` } },
      sh("output", "tensor(10.)\ntensor(5.)\ntensor(1.5000, requires_grad=True)\nTrue False"),
      { ul: [
        "A name ending in `_`, such as `zero_()`, changes the tensor in place.",
        "`.detach()` gives the same numbers with no memory of how they were made. Use it before `.numpy()`."
      ] },
      { h: "Train with it" },
      run("train", "the line from PB1.4, with no gradient written out", P`
from tiny import Value

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [52.0, 55.0, 61.0, 64.0, 68.0]
w, b = Value(0.0), Value(0.0)

for step in range(1500):
    loss = Value(0.0)
    for x, y in zip(xs, ys):
        e = w * x + b - y
        loss = loss + e * e
    loss = loss * (1 / len(xs))
    w.grad = b.grad = 0.0
    loss.backward()
    w.data -= 0.05 * w.grad
    b.data -= 0.05 * b.grad
print(f"w = {w.data:.2f}, b = {b.data:.2f}")`, "", TF),
      { code: { lang: "python", cap: "the same loop in PyTorch, on whole arrays", src: P`
import torch

x = torch.tensor([1.0, 2.0, 3.0, 4.0, 5.0])
y = torch.tensor([52.0, 55.0, 61.0, 64.0, 68.0])
w = torch.tensor(0.0, requires_grad=True)
b = torch.tensor(0.0, requires_grad=True)

for step in range(1500):
    loss = ((w * x + b - y) ** 2).mean()
    loss.backward()
    with torch.no_grad():
        w -= 0.05 * w.grad
        b -= 0.05 * b.grad
    w.grad.zero_()
    b.grad.zero_()
print(f"w = {w.item():.2f}, b = {b.item():.2f}")` } },
      sh("output", "w = 4.10, b = 47.70"),
      page("Under the hood"),
      { ul: [
        "The values and their parents form a **graph**: values are the nodes, and an arrow runs from each to what it was made from.",
        "The graph is built **as your code runs**. An `if` or a loop just builds a different graph each time.",
        "The order matters. A value may pass its gradient back only once **all** of it has arrived. Putting parents first, then reversing, is a **topological sort** of the graph.",
        "One walk back gives the slope for **every** weight. Nudging needs two runs of the model for each weight."
      ] },
      run("matrix", "PyTorch's nodes are whole arrays: one rule for each operation", P`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(4, 3))
w = rng.normal(size=3)


def loss(w):
    return ((X @ w) ** 2).sum()


out = X @ w                 # forwards
d_out = 2 * out             # back through the square and the sum
d_w = X.T @ d_out           # back through X @ w

h = 1e-5
nudges = np.eye(3) * h
measured = [(loss(w + n) - loss(w - n)) / (2 * h) for n in nudges]
print(d_w.shape == w.shape)
print(np.allclose(d_w, measured))`),
      page("Pitfalls"),
      { h: "Brackets that do not match — SyntaxError" },
      run("pit-bracket", "a tensor needs [ ] inside ( )", P`
rows = list([[1.0, 2.0], [3.0, 4.0)]
print(rows)`),
      { h: "Backward on a plain number — AttributeError" },
      run("pit-plain", "nothing was recorded, so there is nothing to walk", P`
w = 2.0
loss = (w * 3.0 - 10.0) ** 2
loss.backward()`),
      { h: "Whole-number weights" },
      run("pit-int", "no error: the half is thrown away", P`
import numpy as np

w = np.array([1, 2, 3])
w[0] = w[0] - 0.5
print(w)`),
      { ul: [ "Step the whole array, `w -= 0.5`, and NumPy does stop you, with a `UFuncTypeError`. PyTorch refuses earlier, at `requires_grad=True`. Write `1.0`, not `1`." ] },
      { h: "Never resetting the gradient" },
      run("pit-zero", "no error, but it cannot settle", P`
from tiny import Value

for reset in (True, False):
    w = Value(0.0)
    for step in range(20):
        if reset:
            w.grad = 0.0
        e = w - 3.0
        (e * e).backward()
        w.data -= 0.1 * w.grad
    print("reset" if reset else "never", f"{w.data:.2f}")`, "", TF),
      { ul: [ "The aim is 3. Each step without a reset also repeats all the old steps, so it swings past and back." ] },
      { h: "Making a new weight instead of changing the old one" },
      run("pit-new", "the new w is a result, with no gradient of its own", P`
from tiny import Value

w = Value(2.0)
(w * 5.0).backward()
w = w - w.grad * 0.1
print(w.data, w.grad, len(w.parents))`, "", TF),
      { ul: [ "In PyTorch, `w = w - rate * w.grad` does the same. Use `w -= ...` inside `torch.no_grad()`." ] },
      { h: "Three messages PyTorch will show you" },
      { code: { lang: "python", cap: "each caught, so the program carries on", src: P`
import torch

w = torch.tensor([1.0, 2.0], requires_grad=True)
try:
    (w * 3).backward()
except RuntimeError as err:
    print("1.", err)

try:
    torch.tensor([1, 2], requires_grad=True)
except RuntimeError as err:
    print("2.", err)

try:
    torch.ones(2, 3) @ torch.ones(2)
except RuntimeError as err:
    print("3.", err)` } },
      sh("output", "1. grad can be implicitly created only for scalar outputs\n2. Only Tensors of floating point and complex dtype can require gradients\n3. size mismatch, got input (2), mat (2x3), vec (2)"),
      { ul: [ "1: take a mean or a sum first. 2: use floats. 3: print the shapes; the inner sizes, 3 and 2, must match." ] },
      page("Connections"),
      { ul: [
        "**Back:** PB1.4 — finite differences and descent. PB1.10 — the chain rule, layer by layer.",
        "**Maths:** the chain rule: multiply the slopes along a path, and add over the paths.",
        "**Computer Science:** a graph, a depth-first visit, and a topological order.",
        "**Next:** PB2.6 puts tensors, layers and an optimiser into one training loop."
      ] },
      page("Good practice"),
      { ul: [
        "Print `.shape` and `.dtype` first whenever something fails.",
        "Test your own gradient code against finite differences.",
        "Call `torch.manual_seed(0)` at the top, so that a run can be repeated.",
        "Use `loss.item()` when you store a loss. Keeping the tensor keeps the whole graph in memory."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *A batch of images* and *Gradients of any expression*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "NumPy", "PyTorch"], rows: [
        ["make one", "`np.array([1.0, 2.0])`", "`torch.tensor([1.0, 2.0])`"],
        ["zeros, random", "`np.zeros((2, 3))`, `rng.normal(size=(2, 3))`", "`torch.zeros(2, 3)`, `torch.randn(2, 3)`"],
        ["change type", "`a.astype(np.float32)`", "`t.float()`"],
        ["across rows", "`a.mean(axis=0)`", "`t.mean(dim=0)`"],
        ["one number out", "`a.item()`", "`t.item()`"],
        ["convert", "`torch.from_numpy(a)`", "`t.detach().numpy()`"],
        ["ask for a gradient", "by hand", "`requires_grad=True`"],
        ["work them out", "by hand", "`loss.backward()`, then `w.grad`"],
        ["reset", "—", "`w.grad.zero_()`"],
        ["do not record", "—", "`with torch.no_grad():`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
from tiny import Value

a, b = Value(4.0), Value(5.0)
(a * b + a).backward()
print(a.grad, b.grad)`, fs: TF, why: "a reaches the answer twice: slope b from the product and 1 from the sum, so 6. For b it is a, 4.", concepts: ["ml-autograd"] },
        { id: "p2", src: P`
import numpy as np

a = np.zeros((2, 3, 4), dtype=np.float32)
print(a.reshape(2, -1).shape, a.dtype)`, why: "-1 means \"whatever is left\": 3 × 4 = 12. The type does not change.", concepts: ["ml-tensor"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so that both paths to x count.", src: "x_grad = 0.0\nfor slope in [3.0, 4.0]:\n    x_grad @@ slope * 2.0\nprint(x_grad)", out: "14.0", answer: "+=", concepts: ["ml-accumulate"] } ],
      bug: [ { id: "b1", q: "The gradient of 5w is 5 every time. The second line should print 5.0 too.", src: "from tiny import Value\n\nw = Value(1.0)\nfor turn in range(2):\n    (w * 5.0).backward()\n    print(w.grad)", fs: TF, out: "5.0\n5.0", fixedText: "prints 5.0 twice", why: "backward adds to grad: set w.grad = 0.0 before each call.", concepts: ["ml-accumulate"] } ]
    },
    flashcards: [
      ["What can a tensor do that a NumPy array cannot?", "Remember how it was made, so `backward()` can work out gradients."],
      ["What does `loss.backward()` do?", "Walks back from the loss and adds each slope to the `.grad` of every tensor that asked for one."],
      ["Why must gradients be reset?", "`backward()` adds to `.grad`; it never replaces it."],
      ["What is `torch.no_grad()` for?", "Changing weights, or predicting, without recording the sums."],
      ["Which types: weights, and class labels?", "`float32` for weights, `int64` for labels."],
      ["Why does a value used twice get two slopes added?", "Both paths change the answer, and the chain rule adds over paths."],
      ["How do you check a gradient?", "Finite differences: `(f(x + h) - f(x - h)) / (2 * h)`."]
    ],
    quiz: [
      { q: "`w.grad` is 6 after one `backward()`. You run the same loss again without a reset. What is it now?", opts: ["0", "6", "12", "36"], ans: 2, why: "The second 6 is added to the first." },
      { q: "In `p = w * x`, what is the slope of `p` with respect to `w`?", opts: ["`x`", "`w`", "`1`", "`w * x`"], ans: 0, why: "Move w by a little, and p moves x times as much." },
      { q: "`backward()` complains about a tensor of 32 losses. What is the usual fix?", opts: ["Call it 32 times", "Take their mean first", "Turn them into whole numbers", "Use `no_grad`"], ans: 1, why: "It starts from a single number." },
      { q: "A NumPy array goes in with `from_numpy` and the layer complains about `Double`. Why?", opts: ["The array is too large to convert", "The shape is wrong", "It has no gradient", "The array is `float64`"], ans: 3, why: "NumPy's default is float64. Call .float()." }
    ]
  });

  K.add({ tasks: {
    "PB2.5-batch": { lesson: "PB2.5", title: "A batch of images", tier: "warm-up", minutes: 12, concepts: ["ml-tensor"], requires: ["np-array"],
      statement: ["A network wants a table of floats: one row an image, one column a pixel.", "The first line is `n h w`: how many images, and their height and width. The second line has all the pixels, whole numbers from 0 to 255, image after image.", { ul: [
        "Make an array of shape `(n, h, w)`, of type `float32`, with every pixel divided by 255.",
        "Flatten each image into one row."
      ] }, "Print the flat array's shape as `rows columns`, then its dtype, then each image's mean brightness to two decimals, one a line."],
      starter: "import numpy as np\n\nn, h, w = map(int, input().split())\n",
      examples: [{ stdin: "2 2 2\n0 255 0 255 255 255 255 255", out: "2 4\nfloat32\n0.50\n1.00" }],
      hidden: [{ stdin: "3 1 2\n0 0 51 51 102 204", out: "3 2\nfloat32\n0.00\n0.20\n0.60" }, { stdin: "1 2 3\n255 0 0 0 0 0", out: "1 6\nfloat32\n0.17" }],
      hints: ["np.array(input().split(), dtype=np.float32) reads the pixels.", "Divide by 255, then reshape(n, h, w), then reshape(n, -1).", "The mean of each row is mean(axis=1)."],
      answer: P`
import numpy as np

n, h, w = map(int, input().split())
images = np.array(input().split(), dtype=np.float32).reshape(n, h, w) / 255
flat = images.reshape(n, -1)
print(*flat.shape)
print(flat.dtype)
for mean in flat.mean(axis=1):
    print(f"{mean:.2f}")` },
    "PB2.5-graph": { lesson: "PB2.5", title: "Gradients of any expression", tier: "core", minutes: 35, concepts: ["ml-autograd", "ml-accumulate"], requires: ["py-class"],
      statement: ["Write your own `Value` class with `+`, `*` and `backward`, and use it on an expression you have not seen.", "The first line gives the variables, such as `a=2 b=3`. The second is an expression in **reverse Polish**: `a b * a +` means a × b + a. A token is a variable, `+` or `*`.", "Print the result, then each variable's gradient as `name gradient`, in the order given. Print every number to two decimals. A variable that is not used has gradient 0."],
      starter: "class Value:\n    def __init__(self, data, parents=(), slopes=()):\n        self.data = data\n        self.grad = 0.0\n        self.parents = parents\n        self.slopes = slopes\n",
      examples: [{ stdin: "a=2 b=3\na b * a +", out: "8.00\na 4.00\nb 2.00" }],
      hidden: [
        { stdin: "x=3\nx x * x *", out: "27.00\nx 27.00" },
        { stdin: "a=1.5 b=-2 c=4\na b + c * a b + *", out: "1.00\na -4.00\nb -4.00\nc 0.25" },
        { stdin: "p=5 q=7\np", out: "5.00\np 1.00\nq 0.00" }
      ],
      rules: [uses(/class\s+Value/, "Write the Value class."), uses(/def\s+backward/, "Give Value a backward method.", "backward")],
      hints: ["__add__ returns Value(self.data + other.data, (self, other), (1.0, 1.0)); for * the slopes are (other.data, self.data).", "Use a stack for the expression: push the variables, and for + or * pop two and push the result.", "backward: list each value after its parents, set the last one's grad to 1.0, then go backwards adding slope * v.grad to each parent."],
      answer: P`
class Value:
    def __init__(self, data, parents=(), slopes=()):
        self.data = data
        self.grad = 0.0
        self.parents = parents
        self.slopes = slopes

    def __add__(self, other):
        return Value(self.data + other.data, (self, other), (1.0, 1.0))

    def __mul__(self, other):
        return Value(self.data * other.data, (self, other),
                     (other.data, self.data))

    def backward(self):
        order, seen = [], set()

        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)

        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for p, slope in zip(v.parents, v.slopes):
                p.grad += slope * v.grad


names = {}
for part in input().split():
    name, number = part.split("=")
    names[name] = Value(float(number))

stack = []
for token in input().split():
    if token in names:
        stack.append(names[token])
    else:
        b, a = stack.pop(), stack.pop()
        stack.append(a + b if token == "+" else a * b)

result = stack.pop()
result.backward()
print(f"{result.data:.2f}")
for name, value in names.items():
    print(name, f"{value.grad:.2f}")` }
  } });

  K.add({ cards: {
    "pb25-shape": { lesson: "PB2.5", kind: "predict", concepts: ["ml-tensor"], vary: function (r) {
      var n = 2 + r(5), h = 2 + r(4), w = 2 + r(4);
      return { prompt: "What does this print?", src: "import numpy as np\n\nx = np.ones((" + n + ", " + h + ", " + w + "), dtype=np.float32)\nflat = x.reshape(" + n + ", -1)\nprint(flat.shape, flat.dtype)\nprint(flat.sum(axis=1)[0])", why: "Each " + h + " × " + w + " image becomes a row of " + h * w + " ones." }; } },
    "pb25-chain": { lesson: "PB2.5", kind: "write", concepts: ["ml-autograd"], vary: function (r) {
      function out(w, x, b, y) { var e = w * x + b - y; return (e * e) + "\n" + (2 * e * x) + " " + (2 * e); }
      var w = 1 + r(5), x = 2 + r(5), b = r(6), y = w * x + b + (1 + r(4)) * (r(2) ? 1 : -1);
      return { prompt: "The input is four whole numbers `w x b y`. The loss is `(w * x + b - y) ** 2`. Print the loss, then on the next line its slopes with respect to `w` and to `b`, as whole numbers.", starter: "w, x, b, y = map(int, input().split())\n",
        cases: [{ stdin: [w, x, b, y].join(" "), out: out(w, x, b, y) }, { stdin: "2 3 1 10", out: "9\n-18 -6" }],
        answer: "w, x, b, y = map(int, input().split())\ne = w * x + b - y\nprint(e * e)\nprint(2 * e * x, 2 * e)" }; } },
    "pb25-adds": { lesson: "PB2.5", kind: "predict", concepts: ["ml-accumulate"], vary: function (r) {
      var a = 2 + r(7), b = 2 + r(7), n = 2 + r(3);
      return { prompt: "`Value` is the small autograd from the lesson. What does this print?", fs: TF, src: "from tiny import Value\n\nw = Value(1.0)\nfor turn in range(" + n + "):\n    (w * " + a + ".0).backward()\nprint(w.grad)\nw.grad = 0.0\n(w * " + b + ".0).backward()\nprint(w.grad)", why: "The slope is " + a + " each time and it adds up " + n + " times. After the reset there is only the new one, " + b + "." }; } }
  } });


  /* ================================================================
     PB2.6 PyTorch: the training loop
     ================================================================ */
  K.add({ concepts: {
    "ml-batch": { name: "Mini-batches and epochs", lesson: "PB2.6", about: "shuffle, slice, step on each slice" },
    "ml-loop": { name: "The training loop", lesson: "PB2.6", about: "forward, loss, backward, step, zero" },
    "ml-earlystop": { name: "Keeping the best weights", lesson: "PB2.6", about: "validation loss, a copy, and patience" }
  } });

  /* the small network PB2.6 and PB2.8 share */
  var NET = P`
import numpy as np


def rings(n, seed):
    """Made-up points: class 1 inside a circle, one label in ten wrong."""
    rng = np.random.default_rng(seed)
    X = rng.uniform(-1, 1, (n, 2))
    y = ((X ** 2).sum(axis=1) < 0.5).astype(int)
    wrong = rng.random(n) < 0.1
    return X, np.where(wrong, 1 - y, y)


def softmax(scores):
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


def cross_entropy(scores, y):
    return -np.log(softmax(scores)[np.arange(len(y)), y]).mean()


class Net:
    """One hidden layer with ReLU. Scores out, one a class."""

    def __init__(self, inputs, hidden, classes, seed=0):
        rng = np.random.default_rng(seed)
        self.params = {
            "W1": rng.normal(0, np.sqrt(2 / inputs), (inputs, hidden)),
            "b1": np.zeros(hidden),
            "W2": rng.normal(0, np.sqrt(2 / hidden), (hidden, classes)),
            "b2": np.zeros(classes),
        }

    def forward(self, X):
        p = self.params
        self.X = X
        self.H = np.maximum(0, X @ p["W1"] + p["b1"])
        return self.H @ p["W2"] + p["b2"]

    def backward(self, scores, y):
        d = softmax(scores)
        d[np.arange(len(y)), y] -= 1
        d /= len(y)
        back = (d @ self.params["W2"].T) * (self.H > 0)
        return {"W1": self.X.T @ back, "b1": back.sum(axis=0),
                "W2": self.H.T @ d, "b2": d.sum(axis=0)}
`;
  var NF = { "net.py": NET };

  K.lesson("PB2.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Autograd gives you gradients. You still need everything round it: layers, a loss, a way to step, and a way to know when to stop.",
        "Working out the gradient from **all** the rows for every single step is slow, and a big data set does not fit in memory.",
        "If you train too long, the last weights are not the best ones.",
        "One loop answers all of this. Nearly every PyTorch program contains it."
      ] },
      page("Core idea"),
      { ul: [
        "Take a small **batch** of rows. Work out the loss and its gradients on those rows only. Step. Take the next batch.",
        "Once through all the rows is an **epoch**.",
        "After each epoch, measure the loss on **validation** rows (PB2.4). Keep a copy of the weights that did best."
      ] },
      run("loop", "the whole loop in NumPy", P`
import numpy as np
from net import rings, cross_entropy, Net

X, y = rings(60, seed=1)
X_val, y_val = rings(200, seed=2)
net = Net(2, 64, 2)
rng = np.random.default_rng(0)

for epoch in range(1, 26):
    order = rng.permutation(len(X))             # shuffle
    for start in range(0, len(X), 20):
        rows = order[start:start + 20]          # one batch
        scores = net.forward(X[rows])           # forward
        grads = net.backward(scores, y[rows])   # backward
        for name in grads:                      # step
            net.params[name] -= 0.3 * grads[name]
    if epoch % 5 == 0:
        print(f"epoch {epoch:2}",
              f"train {cross_entropy(net.forward(X), y):.3f}",
              f"val {cross_entropy(net.forward(X_val), y_val):.3f}")`, "", NF),
      { ul: [
        "`net.py` holds a network with one hidden layer, as in PB1.10, and `rings`: made-up points, class 1 inside a circle, with one label in ten deliberately wrong.",
        "60 rows in batches of 20 is 3 steps an epoch."
      ] },
      page("Rules"),
      { ol: [
        "**Forward**: `scores = model(xb)`",
        "**Loss**: `loss = loss_fn(scores, yb)`",
        "**Zero**: `optimiser.zero_grad()`",
        "**Backward**: `loss.backward()`",
        "**Step**: `optimiser.step()`"
      ] },
      { ul: [
        "Zero may come first instead, but it must come before `backward()`.",
        "**Shuffle** the training rows each epoch. Do not bother with validation rows: the order changes nothing.",
        "Validation rows are only measured. They never reach `backward()`.",
        "Call `model.train()` before training and `model.eval()` before measuring."
      ] },
      run("batches", "every row once, the last batch may be short", P`
import numpy as np

rng = np.random.default_rng(0)
order = rng.permutation(10)
seen = []
for start in range(0, 10, 4):
    rows = order[start:start + 4]
    seen.extend(rows)
    print("batch of", len(rows))
print(np.sort(seen))`),
      page("Variations"),
      { h: "A model in PyTorch" },
      { ul: [
        "`nn.Linear(2, 64)` is a layer: weights, biases and `x @ W + b`.",
        "A model is a class that inherits from `nn.Module`. Make the layers in `__init__`; use them in `forward`.",
        "Call `model(x)`, not `model.forward(x)`."
      ] },
      { code: { lang: "python", cap: "one hidden layer (your own computer)", src: P`
import torch
from torch import nn


class Net(nn.Module):
    def __init__(self, inputs, hidden, classes):
        super().__init__()
        self.first = nn.Linear(inputs, hidden)
        self.second = nn.Linear(hidden, classes)

    def forward(self, x):
        return self.second(torch.relu(self.first(x)))


torch.manual_seed(0)
model = Net(2, 64, 2)
for name, p in model.named_parameters():
    print(name, tuple(p.shape))
print(sum(p.numel() for p in model.parameters()), "weights")
print(model(torch.zeros(5, 2)).shape)` } },
      sh("output", "first.weight (64, 2)\nfirst.bias (64,)\nsecond.weight (2, 64)\nsecond.bias (2,)\n322 weights\ntorch.Size([5, 2])"),
      { ul: [
        "`super().__init__()` must come first, or the layers are not registered.",
        "PyTorch keeps a layer's weights as (outputs, inputs), the other way round from our `W1`.",
        "The model ends in raw **scores**, also called **logits**. There is no softmax in it."
      ] },
      { h: "The loss takes scores, not probabilities" },
      { ul: [ "`nn.CrossEntropyLoss` does the softmax itself. Do it in the model too and it happens **twice**." ] },
      run("logits", "softmax twice flattens a confident answer", P`
import numpy as np
from net import softmax, cross_entropy

scores = np.array([[6.0, 0.0, 0.0]])
y = np.array([0])
print(np.round(softmax(scores), 3), f"{cross_entropy(scores, y):.3f}")

twice = softmax(softmax(scores))
print(np.round(twice, 3), f"{cross_entropy(softmax(scores), y):.3f}")`, "", NF),
      { ul: [ "The answer is right and sure, but the second loss stays high. Training still runs, only badly." ] },
      { h: "The whole loop in PyTorch" },
      { code: { lang: "python", cap: "batches, Adam, validation, and the best weights kept", src: P`
import copy

import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset


def rings(n, seed):
    rng = np.random.default_rng(seed)
    X = rng.uniform(-1, 1, (n, 2))
    y = ((X ** 2).sum(axis=1) < 0.5).astype(int)
    wrong = rng.random(n) < 0.1
    y = np.where(wrong, 1 - y, y)
    return torch.tensor(X, dtype=torch.float32), torch.tensor(y)


torch.manual_seed(0)
train = TensorDataset(*rings(60, seed=1))
loader = DataLoader(train, batch_size=20, shuffle=True)
X_val, y_val = rings(200, seed=2)

model = nn.Sequential(nn.Linear(2, 64), nn.ReLU(), nn.Linear(64, 2))
loss_fn = nn.CrossEntropyLoss()
optimiser = torch.optim.Adam(model.parameters(), lr=0.01)

best, best_state, waited = float("inf"), None, 0
for epoch in range(1, 501):
    model.train()
    for xb, yb in loader:
        loss = loss_fn(model(xb), yb)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()

    model.eval()
    with torch.no_grad():
        val = loss_fn(model(X_val), y_val).item()
    if val < best:
        best, best_epoch, waited = val, epoch, 0
        best_state = copy.deepcopy(model.state_dict())
    else:
        waited += 1
        if waited == 20:
            break

print("stopped after epoch", epoch)
print(f"last weights: {val:.2f}")
model.load_state_dict(best_state)
with torch.no_grad():
    val = loss_fn(model(X_val), y_val).item()
print(f"best weights: {val:.2f}, from epoch {best_epoch}")
torch.save(model.state_dict(), "best.pt")` } },
      sh("output", "stopped after epoch 41\nlast weights: 0.51\nbest weights: 0.44, from epoch 21"),
      { ul: [
        "`nn.Sequential` is enough when the layers simply follow each other.",
        "A **Dataset** answers \"how many rows?\" and \"give me row i\". `TensorDataset` wraps tensors you already have.",
        "A **DataLoader** shuffles it and hands it out in batches.",
        "`state_dict()` is a dictionary from each weight's name to its tensor."
      ] },
      { h: "Load the weights again" },
      { code: { lang: "python", cap: "build the same shape, then fill it", src: P`
import torch
from torch import nn


def build():
    return nn.Sequential(nn.Linear(2, 64), nn.ReLU(), nn.Linear(64, 2))


torch.manual_seed(0)
model = build()
torch.save(model.state_dict(), "best.pt")
print(list(model.state_dict()))

again = build()
again.load_state_dict(torch.load("best.pt", weights_only=True))
again.eval()
x = torch.ones(1, 2)
print(torch.equal(model(x), again(x)))` } },
      sh("output", "['0.weight', '0.bias', '2.weight', '2.bias']\nTrue"),
      { ul: [ "The file holds only weights, so keep the code that builds the model beside it.", "`weights_only=True` refuses anything but plain data. That is the pickle danger of PB2.2, closed." ] },
      { h: "When validation loss turns" },
      run("turn", "carry on training, and look at both losses", P`
import numpy as np
from net import rings, cross_entropy, Net

X, y = rings(60, seed=1)
X_val, y_val = rings(200, seed=2)
net = Net(2, 64, 2)
rng = np.random.default_rng(0)

for epoch in range(1, 401):
    order = rng.permutation(60)
    for start in range(0, 60, 20):
        rows = order[start:start + 20]
        grads = net.backward(net.forward(X[rows]), y[rows])
        for name in grads:
            net.params[name] -= 0.3 * grads[name]
    if epoch in (5, 25, 100, 400):
        scores = net.forward(X_val)
        print(f"epoch {epoch:3}",
              f"train {cross_entropy(net.forward(X), y):.2f}",
              f"val {cross_entropy(scores, y_val):.2f}",
              f"val accuracy {(scores.argmax(axis=1) == y_val).mean():.2f}")`, "", NF),
      { ul: [
        "The training loss goes on falling: the net is learning the wrong labels by heart.",
        "The validation loss falls, then climbs. That is overfitting.",
        "Validation **accuracy** hardly moves. The net is not wrong more often. It is **surer** when it is wrong, and cross-entropy punishes that."
      ] },
      { h: "Patience" },
      run("patience", "stop after three epochs with nothing better", P`
val_losses = [0.70, 0.52, 0.45, 0.47, 0.44, 0.46, 0.48, 0.45, 0.60]

best, waited = float("inf"), 0
for epoch, val in enumerate(val_losses, start=1):
    if val < best:
        best, best_epoch, waited = val, epoch, 0
    else:
        waited += 1
        if waited == 3:
            break
print("stopped after epoch", epoch)
print("keep epoch", best_epoch, "with", best)`),
      { ul: [ "This is **early stopping**. Validation loss wobbles, so one bad epoch is not a reason to stop.", "Epoch 4 was worse than 3, and epoch 5 was the best of all." ] },
      { h: "Batch size" },
      run("noise", "how far a batch's gradient is from the full one", P`
import numpy as np
from net import rings, Net

X, y = rings(1000, seed=1)
net = Net(2, 16, 2)
rng = np.random.default_rng(0)
full = net.backward(net.forward(X), y)["W1"]

for size in [1, 10, 100]:
    off = []
    for _ in range(200):
        rows = rng.choice(1000, size, replace=False)
        g = net.backward(net.forward(X[rows]), y[rows])["W1"]
        off.append(np.linalg.norm(g - full))
    print(f"batch {size:3}: off by {np.mean(off):.2f}")`, "", NF),
      { ul: [
        "A small batch gives a rougher direction, but many more steps for the same work.",
        "Ten times the rows makes it about three times better: √10, as with the standard error of a mean."
      ] },
      { h: "Optimisers" },
      run("optimisers", "60 steps down a long, narrow valley", P`
import numpy as np

steep = np.array([1.0, 50.0])       # loss = w0**2 / 2 + 50 * w1**2 / 2


def run(kind, rate):
    w = np.array([10.0, 1.0])
    m, v = np.zeros(2), np.zeros(2)
    for t in range(1, 61):
        g = steep * w
        if kind == "sgd":
            w = w - rate * g
        elif kind == "momentum":
            m = 0.9 * m + g
            w = w - rate * m
        else:                       # Adam
            m = 0.9 * m + 0.1 * g
            v = 0.999 * v + 0.001 * g ** 2
            w = w - rate * (m / (1 - 0.9 ** t)) / (
                np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
    return (steep * w ** 2).sum() / 2


for kind, rate in [("sgd", 0.03), ("momentum", 0.03), ("adam", 0.5)]:
    print(f"{kind:<9}{run(kind, rate):.3f}")`),
      { ul: [
        "**SGD** (stochastic gradient descent) is the plain step on a batch. Here the steep side limits the rate, and the gentle side crawls.",
        "**Momentum** adds up recent gradients, like a rolling ball.",
        "**Adam** also gives each weight its own step size. It is a good first choice, with `lr=0.001`."
      ] },
      page("Under the hood"),
      { ul: [
        "`train()` and `eval()` change how some layers behave. They do not train or measure anything.",
        "**Dropout** is one such layer. In training it sets a random share of its inputs to 0, so the net cannot lean on any one of them. In eval mode it does nothing."
      ] },
      { code: { lang: "python", cap: "the same layer in both modes", src: P`
import torch
from torch import nn

torch.manual_seed(0)
drop = nn.Dropout(p=0.5)
x = torch.ones(8)
drop.train()
print(drop(x))
drop.eval()
print(drop(x))` } },
      sh("output", "tensor([0., 0., 2., 0., 0., 0., 2., 2.])\ntensor([1., 1., 1., 1., 1., 1., 1., 1.])"),
      run("dropout", "why the survivors are doubled", P`
import numpy as np

rng = np.random.default_rng(0)
x = np.ones(100_000)
keep = rng.random(x.size) >= 0.5
dropped = np.where(keep, x / 0.5, 0.0)
print(sorted(set(dropped.tolist())), f"{dropped.mean():.2f}")`),
      { ul: [
        "Dividing by the share kept leaves the average the same, so eval mode needs no change.",
        "`eval()` and `no_grad()` are different jobs. One changes the layers; the other stops the recording. Measuring needs both."
      ] },
      page("Pitfalls"),
      { h: "A loop without its colon — SyntaxError" },
      run("pit-colon", "expected ':'", P`
for epoch in range(3)
    print(epoch)`),
      { h: "Keeping a name, not a copy" },
      run("pit-copy", "the best weights change with the rest", P`
import numpy as np

params = {"w": np.array([1.0, 2.0])}
best = dict(params)                     # a new dict, the same arrays
safe = {k: v.copy() for k, v in params.items()}

params["w"] -= 0.5                      # training carries on
print(best["w"], safe["w"])`),
      { ul: [ "`state_dict()` also points at the live weights. That is why the loop used `copy.deepcopy`." ] },
      { h: "A column minus a row" },
      run("pit-shape", "no error, and a loss that means nothing", P`
import numpy as np

guess = np.array([[1.0], [2.0], [3.0]])     # (3, 1), as a layer gives it
y = np.array([1.0, 2.0, 3.0])               # (3,)
print((guess - y).shape, f"{((guess - y) ** 2).mean():.2f}")
print(f"{((guess[:, 0] - y) ** 2).mean():.2f}")`),
      { ul: [ "Every guess was perfect. Broadcasting compared each guess with **every** answer. `nn.MSELoss` warns about this; your own formula will not." ] },
      { h: "Batches that are not shuffled" },
      run("pit-order", "the file was sorted by class", P`
import numpy as np

y = np.array([0] * 6 + [1] * 6)
print([y[s:s + 4].tolist() for s in range(0, 12, 4)])
order = np.random.default_rng(1).permutation(12)
print([y[order][s:s + 4].tolist() for s in range(0, 12, 4)])`),
      { ul: [ "In sorted order, the first step sees only class 0 and the last only class 1. Each undoes the other." ] },
      { h: "Averaging batches of different sizes" },
      run("pit-mean", "the short batch counts as much as a full one", P`
losses, sizes = [0.2, 0.2, 1.0], [100, 100, 10]
print(f"{sum(losses) / 3:.3f}")
print(f"{sum(a * n for a, n in zip(losses, sizes)) / sum(sizes):.3f}")`),
      page("Connections"),
      { ul: [
        "**Back:** PB1.10 — the gradients in `net.py`. PB2.4 — validation, and why the test set waits.",
        "**Maths:** the standard error of a mean falls as 1/√n. So does the noise in a batch.",
        "**C#:** a DataLoader is an `IEnumerable` of batches, read with a loop.",
        "**Next:** PB2.7 changes the layers and leaves this loop alone."
      ] },
      page("Good practice"),
      { ul: [
        "First make the net learn **one** batch by heart. If it cannot, there is a bug.",
        "Print both losses from the first run.",
        "Tune the learning rate before anything else: try 0.1, 0.01, 0.001.",
        "Save the best weights to a file, with the settings that made them."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Early stopping* and *A training loop of your own*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "PyTorch"], rows: [
        ["wrap the data", "`TensorDataset(X, y)`"],
        ["batches", "`DataLoader(data, batch_size=32, shuffle=True)`"],
        ["layers in a row", "`nn.Sequential(nn.Linear(2, 64), nn.ReLU(), ...)`"],
        ["loss for classes", "`nn.CrossEntropyLoss()(scores, labels)`"],
        ["loss for numbers", "`nn.MSELoss()(guess, y)`"],
        ["optimiser", "`torch.optim.Adam(model.parameters(), lr=0.001)`"],
        ["one step", "`zero_grad()`, `backward()`, `step()`"],
        ["measure", "`model.eval()` and `with torch.no_grad():`"],
        ["keep the best", "`copy.deepcopy(model.state_dict())`"],
        ["save, load", "`torch.save(state, f)`, `torch.load(f, weights_only=True)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
rows, size, epochs = 50, 20, 4
steps = 0
for epoch in range(epochs):
    for start in range(0, rows, size):
        steps += 1
print(steps)`, why: "Batches of 20, 20 and 10: three steps an epoch, four epochs.", concepts: ["ml-batch"] },
        { id: "p2", src: P`
best, kept = 9.0, None
for epoch, val in enumerate([0.9, 0.5, 0.6, 0.4, 0.7], start=1):
    if val < best:
        best, kept = val, epoch
print(kept, best)`, why: "Epoch 4 has the lowest validation loss. The last epoch is not the best.", concepts: ["ml-earlystop"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the weight moves downhill.", src: "w, rate = 5.0, 0.25\nfor step in range(3):\n    grad = 2 * w\n    w @@ rate * grad\nprint(w)", out: "0.625", answer: "-=", concepts: ["ml-loop"] } ],
      bug: [ { id: "b1", q: "The best weights should still be [1. 2.] after training goes on.", src: "import numpy as np\n\nw = np.array([1.0, 2.0])\nbest = w\nw -= 1.0\nprint(best)", out: "[1. 2.]", fixedText: "prints [1. 2.]", why: "best and w are the same array: keep w.copy().", concepts: ["ml-earlystop"] } ]
    },
    flashcards: [
      ["Name the five parts of a training step.", "Forward, loss, zero the gradients, backward, step."],
      ["What is an epoch?", "Once through all the training rows."],
      ["Why use batches rather than all the rows?", "Many cheap steps in roughly the right direction beat one exact, slow step, and a batch fits in memory."],
      ["What does `CrossEntropyLoss` expect?", "Raw scores (no softmax) and whole-number class labels."],
      ["`eval()` or `no_grad()`: which does what?", "`eval()` changes layers such as dropout. `no_grad()` stops recording."],
      ["What is patience in early stopping?", "How many epochs without a better validation loss you allow before stopping."],
      ["Why copy the best weights?", "Training changes the live arrays in place, so a plain reference changes too."]
    ],
    quiz: [
      { q: "The training loss falls and the validation loss has risen for 20 epochs. What do you keep?", opts: ["The last weights", "The weights with the highest training accuracy", "The weights with the lowest validation loss", "A fresh start"], ans: 2, why: "Validation stands for new rows; the later weights are overfitted." },
      { q: "1,000 rows, batches of 64. How many steps in an epoch?", opts: ["16", "15", "64", "1,000"], ans: 0, why: "15 full batches make 960 rows, and the last 40 make one more." },
      { q: "Predictions from a net with dropout change each time you ask. What was forgotten?", opts: ["`zero_grad()`", "Shuffling", "`backward()`", "`eval()`"], ans: 3, why: "In training mode dropout is still switching inputs off at random." },
      { q: "Where should `optimiser.zero_grad()` go?", opts: ["Between backward and step", "Before backward", "Once, before the loop", "After each epoch"], ans: 1, why: "Between backward and step it would wipe the gradient you are about to use." }
    ]
  });

  K.add({ tasks: {
    "PB2.6-stop": { lesson: "PB2.6", title: "Early stopping", tier: "warm-up", minutes: 12, concepts: ["ml-earlystop"], requires: ["py-fstring"],
      statement: ["The first line is the patience, a whole number. The second is the validation loss after each epoch.", "Go through the epochs, counting from 1. Stop when there have been that many epochs **in a row** with no loss lower than the best so far. An equal loss is not lower.", "Print the epoch training stopped after, then the epoch to keep, then its loss to three decimals, separated by spaces. If patience never runs out, training stops after the last epoch."],
      starter: "patience = int(input())\nlosses = [float(v) for v in input().split()]\n",
      examples: [{ stdin: "2\n0.9 0.5 0.6 0.4 0.41 0.45 0.1", out: "6 4 0.400" }],
      hidden: [{ stdin: "3\n0.8 0.7 0.6 0.5", out: "4 4 0.500" }, { stdin: "1\n0.5 0.5 0.2", out: "2 1 0.500" }, { stdin: "2\n1 2 0.9 2 0.8 3 4 0.1", out: "7 5 0.800" }],
      hints: ["Keep three things: best, best_epoch and waited.", "A lower loss sets best and best_epoch, and puts waited back to 0. Anything else adds 1.", "break when waited equals patience; the loop variable still holds the epoch."],
      answer: P`
patience = int(input())
losses = [float(v) for v in input().split()]

best, best_epoch, waited = float("inf"), 0, 0
for epoch, loss in enumerate(losses, start=1):
    if loss < best:
        best, best_epoch, waited = loss, epoch, 0
    else:
        waited += 1
        if waited == patience:
            break
print(epoch, best_epoch, f"{best:.3f}")` },
    "PB2.6-train": { lesson: "PB2.6", title: "A training loop of your own", tier: "core", minutes: 30, concepts: ["ml-batch", "ml-loop"], requires: ["np-array"],
      statement: ["Fit the line `guess = w * x + b` in mini-batches.", "The first line is `size epochs rate`. The second is the x values and the third the y values.", { ul: [
        "Start from `w = 0` and `b = 0`. Do **not** shuffle, so the answer can be checked: take the rows in order, `size` at a time. The last batch may be shorter.",
        "For each batch, work out the gradient of the **mean** squared error over that batch, and step both numbers.",
        "After each epoch, work out the mean squared error over **all** the rows."
      ] }, "Print one line an epoch: the epoch, then w, b and that error, each to three decimals."],
      starter: "import numpy as np\n\nsize, epochs, rate = input().split()\nx = np.array(input().split(), dtype=float)\ny = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "2 2 0.1\n1 2 3\n3 5 7", out: "1 2.680 1.260 2.933\n2 1.788 0.846 0.364" }],
      hidden: [{ stdin: "1 3 0.05\n0 1 2 -1\n1 3 5 -1", out: "1 1.166 0.723 1.351\n2 1.635 0.976 0.209\n3 1.829 1.053 0.038" }, { stdin: "10 2 0.1\n1 2 3\n3 5 7", out: "1 2.267 1.000 0.332\n2 2.018 0.893 0.005" }],
      hints: ["range(0, len(x), size) gives where each batch starts; x[start:start + size] is the batch.", "error = w * xb + b - yb; the slopes are (2 * error * xb).mean() and (2 * error).mean().", "Work out both slopes before changing w or b, and the epoch's error only after the last batch."],
      answer: P`
import numpy as np

size, epochs, rate = input().split()
size, epochs, rate = int(size), int(epochs), float(rate)
x = np.array(input().split(), dtype=float)
y = np.array(input().split(), dtype=float)

w = b = 0.0
for epoch in range(1, epochs + 1):
    for start in range(0, len(x), size):
        xb, yb = x[start:start + size], y[start:start + size]
        error = w * xb + b - yb
        dw = (2 * error * xb).mean()
        db = (2 * error).mean()
        w -= rate * dw
        b -= rate * db
    mse = ((w * x + b - y) ** 2).mean()
    print(epoch, f"{w:.3f} {b:.3f} {mse:.3f}")` }
  } });

  K.add({ cards: {
    "pb26-steps": { lesson: "PB2.6", kind: "write", concepts: ["ml-batch"], vary: function (r) {
      var size = pick(r, [8, 16, 20, 32]), rows = size * (2 + r(6)) + (r(3) ? 1 + r(size - 1) : 0), ep = 2 + r(5);
      function out(a, b, c) { return Math.ceil(a / b) * c + "\n" + (a % b || b); }
      return { prompt: "The input is `rows size epochs`. Print how many steps training takes, then the size of the last batch in an epoch. A short last batch still counts as a step.", starter: "rows, size, epochs = map(int, input().split())\n",
        cases: [{ stdin: [rows, size, ep].join(" "), out: out(rows, size, ep) }, { stdin: "40 20 3", out: "6\n20" }, { stdin: "41 20 1", out: "3\n1" }],
        answer: "rows, size, epochs = map(int, input().split())\nsteps = (rows + size - 1) // size\nprint(steps * epochs)\nprint(rows % size or size)" }; } },
    "pb26-step": { lesson: "PB2.6", kind: "predict", concepts: ["ml-loop"], vary: function (r) {
      var w = 4 * (2 + r(6)), t = 4 * r(3), k = 2 + r(2);
      var v = w; for (var i = 0; i < k; i++) v = v - 0.25 * 2 * (v - t);
      return { prompt: "What does this print?", src: "w = " + w + ".0\nfor step in range(" + k + "):\n    grad = 2 * (w - " + t + ")\n    w -= 0.25 * grad\nprint(w)", why: "Each step goes half of the way to " + t + ", so " + k + " steps reach " + v + "." }; } },
    "pb26-best": { lesson: "PB2.6", kind: "predict", concepts: ["ml-earlystop"], vary: function (r) {
      var a = 60 + r(20), b = a - 5 - r(10), c = b + 1 + r(5), d = b + 2 + r(5), e = b - 1 - r(9);
      var L = [a, b, c, d, e].map(function (x) { return "0." + x; });
      return { prompt: "Early stopping with a patience of 2. What does this print?", src: "best, waited = 9.0, 0\nfor epoch, val in enumerate([" + L.join(", ") + "], start=1):\n    if val < best:\n        best, kept, waited = val, epoch, 0\n    else:\n        waited += 1\n        if waited == 2:\n            break\nprint(epoch, kept, best)", why: "Epochs 3 and 4 are no better than epoch 2, so it stops there and never sees epoch 5." }; } }
  } });


  /* ================================================================
     PB2.7 Convolutional networks
     ================================================================ */
  K.add({ concepts: {
    "ml-conv": { name: "Convolution", lesson: "PB2.7", about: "a small filter slid over an image" },
    "ml-pool": { name: "Stride, padding and pooling", lesson: "PB2.7", about: "the size that comes out" },
    "ml-shared": { name: "Shared weights", lesson: "PB2.7", about: "why a filter needs so few numbers" }
  } });

  /* convolution, pooling and a text picture, shared by the listings */
  var CONV = P`
import numpy as np


def conv(image, kernel, stride=1, padding=0):
    """Slide the kernel over the image; one number for each place."""
    image = np.pad(image, padding)
    k = len(kernel)
    rows = (image.shape[0] - k) // stride + 1
    cols = (image.shape[1] - k) // stride + 1
    out = np.zeros((rows, cols))
    for r in range(rows):
        for c in range(cols):
            top, left = r * stride, c * stride
            patch = image[top:top + k, left:left + k]
            out[r, c] = (patch * kernel).sum()
    return out


def pool(image, size=2):
    """The largest value in each size x size block."""
    rows, cols = image.shape[0] // size, image.shape[1] // size
    blocks = image[:rows * size, :cols * size]
    return blocks.reshape(rows, size, cols, size).max(axis=(1, 3))


def read(text):
    """A picture drawn with # and . as an array of 1s and 0s."""
    return np.array([[float(ch == "#") for ch in line]
                     for line in text.split()])


def show(a):
    for row in a:
        print("".join("#" if v > 0 else "-" if v < 0 else "." for v in row))


SQUARE = read("""
........
..####..
..####..
..####..
..####..
........
""")
UPRIGHT = np.array([[-1.0, 0, 1], [-1, 0, 1], [-1, 0, 1]])
LEVEL = UPRIGHT.T
`;
  var CF = { "conv.py": CONV };

  K.lesson("PB2.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A dense layer joins every pixel to every unit. For a 200 × 200 photo and 100 units, that is 4 million weights in the first layer.",
        "It also has no idea that pixels have neighbours. A shape learned in one corner means nothing in another.",
        "A **convolutional network** (CNN) looks for small patterns, and looks for the same ones **everywhere**."
      ] },
      page("Core idea"),
      { ul: [
        "A **filter** (or **kernel**) is a small grid of weights, often 3 × 3.",
        "Lay it on a patch of the image. Multiply each pair of numbers and add them up. That is one output number.",
        "Slide it along and do it again. The grid of answers is a **feature map**: it is large where the patch looks like the filter."
      ] },
      run("patch", "one place: multiply and add", P`
import numpy as np

patch = np.array([[0, 1, 1],
                  [0, 1, 1],
                  [0, 1, 1]])
kernel = np.array([[-1, 0, 1],
                   [-1, 0, 1],
                   [-1, 0, 1]])
print(patch * kernel)
print((patch * kernel).sum())`),
      { ul: [ "This filter takes the left column from the right. It gives 3 here, where dark turns to bright, and 0 on a flat patch." ] },
      run("edges", "slid over a whole picture", P`
from conv import conv, show, SQUARE, UPRIGHT, LEVEL

show(SQUARE)
print("upright edges")
show(conv(SQUARE, UPRIGHT))
print("level edges")
show(conv(SQUARE, LEVEL))`, "", CF),
      { ul: [
        "`#` is a positive answer, `-` negative, `.` zero. The square is bright on dark.",
        "The first filter found the left and right sides, with opposite signs. The second found the top and the bottom.",
        "In a CNN nobody writes these filters. They are weights, and training finds them."
      ] },
      page("Rules"),
      { ul: [
        "`conv` for one place: `(patch * kernel).sum()`. Then usually a bias, then ReLU.",
        "**Stride**: how far the filter moves each time. 2 gives about half the size.",
        "**Padding**: rings of zeros added round the image, so the edges are covered.",
        "Output size, each way: `(n + 2 * padding - k) // stride + 1`.",
        "A 3 × 3 filter with padding 1 and stride 1 keeps the size.",
        "**Pooling** shrinks a map by keeping the largest value of each block. It has no weights."
      ] },
      run("size", "the formula against the real thing", P`
import numpy as np
from conv import conv


def size(n, k, stride=1, padding=0):
    return (n + 2 * padding - k) // stride + 1


image = np.ones((8, 8))
for k, stride, padding in [(3, 1, 0), (3, 1, 1), (3, 2, 1), (5, 1, 0)]:
    out = conv(image, np.ones((k, k)), stride, padding)
    print(f"k={k} stride={stride} padding={padding}:",
          size(8, k, stride, padding), out.shape)`, "", CF),
      page("Variations"),
      { h: "The loops themselves" },
      { code: { lang: "python", cap: "conv.py, beside the listings", src: CONV } },
      { h: "Pooling" },
      run("pool", "the largest of each 2 × 2 block", P`
import numpy as np
from conv import pool

a = np.array([[1.0, 0, 2, 3],
              [4, 0, 0, 1],
              [0, 0, 5, 0],
              [0, 6, 0, 0]])
print(pool(a))
nudged = np.array([[0.0, 1, 3, 2],
                   [0, 4, 1, 0],
                   [0, 0, 0, 5],
                   [6, 0, 0, 0]])
print(np.array_equal(pool(a), pool(nudged)))`, "", CF),
      { ul: [
        "It says \"the pattern is somewhere in this block\" and forgets exactly where.",
        "In the second grid, values moved **inside** their blocks and the answer stayed the same. A move across a block's edge would change it."
      ] },
      { h: "Move the picture, and the map moves too" },
      run("shift", "the same answers, one column along", P`
import numpy as np
from conv import conv, SQUARE, UPRIGHT

moved = np.roll(SQUARE, 1, axis=1)
a = conv(SQUARE, UPRIGHT)
b = conv(moved, UPRIGHT)
print(np.array_equal(a[:, :-1], b[:, 1:]))

weights = np.random.default_rng(0).normal(size=SQUARE.size)
print(f"{weights @ SQUARE.ravel():.2f} {weights @ moved.ravel():.2f}")`, "", CF),
      { ul: [ "The last line is one dense unit. For it, the moved square is simply a different input." ] },
      { h: "Count the weights" },
      run("count", "shared weights against a dense layer", P`
def dense(inputs, outputs):
    return inputs * outputs + outputs          # weights + biases


def conv_layer(channels_in, channels_out, k):
    return channels_in * channels_out * k * k + channels_out


for side in [8, 28, 200]:
    print(f"{side}x{side}: dense {dense(side * side, 16):,}",
          f"conv {conv_layer(1, 16, 3):,}")`),
      { ul: [
        "Sixteen 3 × 3 filters are 16 × 9 weights and 16 biases, whatever the size of the image.",
        "Each filter's nine weights are used at every place. That is what **shared** means.",
        "Fewer weights: less to learn, and less room to overfit. Not less arithmetic: the filter still visits every place."
      ] },
      { h: "Channels" },
      { ul: [
        "A colour image has three **channels**: red, green and blue. A layer with 16 filters gives 16 channels.",
        "A filter covers **all** the channels coming in. Its results for them are added into one map."
      ] },
      run("channels", "one filter over three channels", P`
import numpy as np
from conv import conv

image = np.ones((3, 5, 5))              # channels, rows, columns
image[1] = 2
kernel = np.stack([np.full((3, 3), v) for v in (1.0, 0.0, -1.0)])

maps = [conv(image[c], kernel[c]) for c in range(3)]
out = sum(maps)
print([m[0, 0].item() for m in maps], out.shape, out[0, 0])`, "", CF),
      { h: "Learn a filter" },
      run("learn", "gradient descent finds the edge filter by itself", P`
import numpy as np
from conv import conv, UPRIGHT

rng = np.random.default_rng(0)
images = rng.random((20, 8, 8))
wanted = np.array([conv(im, UPRIGHT) for im in images])

view = np.lib.stride_tricks.sliding_window_view
patches = view(images, (3, 3), axis=(1, 2)).reshape(-1, 9)
target = wanted.ravel()

kernel = np.zeros(9)
for step in range(400):
    error = patches @ kernel - target
    kernel -= 0.3 * 2 / len(target) * patches.T @ error
print(patches.shape)
print(np.abs(kernel.reshape(3, 3) - UPRIGHT).max() < 0.01)`, "", CF),
      { ul: [
        "We gave it pictures and the maps we wanted, never the filter.",
        "`sliding_window_view` lists every patch without a loop. Then a convolution is only `patches @ kernel`, and you know its gradient."
      ] },
      { h: "In PyTorch" },
      { code: { lang: "python", cap: "follow the shapes (your own computer)", src: P`
import torch
from torch import nn

torch.manual_seed(0)
x = torch.zeros(32, 1, 8, 8)            # batch, channels, rows, columns
layers = [
    nn.Conv2d(1, 16, kernel_size=3, padding=1), nn.ReLU(),
    nn.MaxPool2d(2),
    nn.Conv2d(16, 32, kernel_size=3, padding=1), nn.ReLU(),
    nn.MaxPool2d(2),
    nn.Flatten(),
    nn.Linear(32 * 2 * 2, 10),
]
for layer in layers:
    x = layer(x)
    n = sum(p.numel() for p in layer.parameters())
    print(f"{type(layer).__name__:<10}{str(tuple(x.shape)):<17}{n:>5}")` } },
      sh("output", "Conv2d    (32, 16, 8, 8)     160\nReLU      (32, 16, 8, 8)       0\nMaxPool2d (32, 16, 4, 4)       0\nConv2d    (32, 32, 4, 4)    4640\nReLU      (32, 32, 4, 4)       0\nMaxPool2d (32, 32, 2, 2)       0\nFlatten   (32, 128)            0\nLinear    (32, 10)          1290"),
      { ul: [
        "The usual pattern: convolution, ReLU, pool, repeat. The maps get smaller and more numerous, and one dense layer decides at the end.",
        "The dense layer needs the number of values left: 32 maps of 2 × 2."
      ] },
      { h: "Dense against CNN" },
      { code: { lang: "python", cap: "made-up pictures: a short line somewhere, level or upright, in noise", src: P`
import numpy as np
import torch
from torch import nn


def pictures(n, seed):
    rng = np.random.default_rng(seed)
    X = rng.normal(0, 0.4, (n, 1, 12, 12))
    y = rng.integers(0, 2, n)
    for i in range(n):
        r, c = rng.integers(0, 8, 2)
        if y[i]:
            X[i, 0, r:r + 5, c] += 1        # upright
        else:
            X[i, 0, r, c:c + 5] += 1        # level
    return torch.tensor(X, dtype=torch.float32), torch.tensor(y)


X, y = pictures(400, seed=1)
X_test, y_test = pictures(2000, seed=2)

torch.manual_seed(0)
dense = nn.Sequential(nn.Flatten(), nn.Linear(144, 32), nn.ReLU(),
                      nn.Linear(32, 2))
cnn = nn.Sequential(nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(),
                    nn.MaxPool2d(2),
                    nn.Conv2d(8, 8, 3, padding=1), nn.ReLU(),
                    nn.AdaptiveMaxPool2d(1), nn.Flatten(),
                    nn.Linear(8, 2))

for name, model in [("dense", dense), ("cnn", cnn)]:
    optimiser = torch.optim.Adam(model.parameters(), lr=0.01)
    for step in range(150):
        loss = nn.functional.cross_entropy(model(X), y)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    with torch.no_grad():
        train = (model(X).argmax(1) == y).float().mean().item()
        test = (model(X_test).argmax(1) == y_test).float().mean().item()
    size = sum(p.numel() for p in model.parameters())
    print(f"{name:<6}{size:>5} weights  train {train:.2f}  test {test:.2f}")` } },
      sh("output", "dense  4706 weights  train 1.00  test 0.63\ncnn     682 weights  train 1.00  test 0.98"),
      { ul: [
        "`AdaptiveMaxPool2d(1)` keeps the strongest answer of each map, wherever it was.",
        "The dense net learned its training pictures by heart. The CNN, with far fewer weights, does much better on new ones.",
        "Fair warning: this job was made to suit a CNN, since the line can be anywhere. On a table of ages and prices, neighbours mean nothing, and a CNN has no advantage."
      ] },
      page("Under the hood"),
      { ul: [
        "In mathematics, **convolution** flips the kernel first. Deep-learning libraries do not; strictly, theirs is **cross-correlation**. When the weights are learned, it makes no difference."
      ] },
      run("flip", "NumPy's convolve flips; correlate does not", P`
import numpy as np

signal = np.array([0, 0, 1, 2, 3])
kernel = np.array([-1, 0, 1])
print(np.correlate(signal, kernel, mode="valid"))
print(np.convolve(signal, kernel, mode="valid"))
print(np.convolve(signal, kernel[::-1], mode="valid"))`),
      { ul: [ "The first layer sees 3 × 3 pixels. A second 3 × 3 layer sees 3 × 3 of **those**, so 5 × 5 pixels. This is its **receptive field**: deeper layers see larger shapes." ] },
      run("field", "which pixels can reach one answer two layers up", P`
import numpy as np
from conv import conv, show

ones = np.ones((3, 3))
reached = np.zeros((9, 9))
for r in range(9):
    for c in range(9):
        dot = np.zeros((9, 9))
        dot[r, c] = 1
        reached[r, c] = conv(conv(dot, ones), ones)[2, 2]
show(reached)`, "", CF),
      page("Pitfalls"),
      { h: "A slice never closed — SyntaxError" },
      run("pit-close", "two ranges, one bracket", P`
image = [[1, 2], [3, 4]]
patch = image[0:2
print(patch)`),
      { h: "Sliding off the edge — ValueError" },
      run("pit-edge", "the last patch is too narrow", P`
import numpy as np

row, kernel = np.arange(5.0), np.array([-1.0, 0.0, 1.0])
for start in range(5):
    print((row[start:start + 3] * kernel).sum())`),
      { ul: [ "There are `n - k + 1` places, not `n`." ] },
      { h: "Subtracting bytes" },
      run("pit-uint8", "image files hold uint8, which wraps round", P`
import numpy as np

row = np.array([10, 200, 30], dtype=np.uint8)
print(row[1:] - row[:-1])
wide = row.astype(np.float32)
print(wide[1:] - wide[:-1])`),
      { h: "Cutting off a border of zero" },
      run("pit-border", "-0 is 0, so nothing is left", P`
import numpy as np

a = np.ones((4, 4))
for border in (1, 0):
    print(border, a[border:-border, border:-border].shape)`),
      { ul: [ "Use `a[border:len(a) - border]`." ] },
      { h: "Channels last" },
      run("pit-channels", "reshape does not reorder; transpose does", P`
import numpy as np

photo = np.zeros((4, 6, 3))             # rows, columns, channels
photo[:, :, 0] = 1                      # all red
wrong = photo.reshape(3, 4, 6)
right = photo.transpose(2, 0, 1)
print(wrong.shape, wrong.mean(axis=(1, 2)).round(2))
print(right.shape, right.mean(axis=(1, 2)))`),
      { ul: [ "Image files give channels **last**; PyTorch wants them **first**. Both shapes look right, but only one still has its red channel." ] },
      { h: "The wrong number of inputs to the dense layer" },
      { code: { lang: "python", cap: "the commonest CNN error", src: P`
import torch
from torch import nn

model = nn.Sequential(nn.Conv2d(1, 16, 3), nn.MaxPool2d(2),
                      nn.Flatten(), nn.Linear(16 * 4 * 4, 10))
try:
    model(torch.zeros(1, 1, 8, 8))
except RuntimeError as err:
    print(err)` } },
      sh("output", "addmm: mat1 and mat2 shapes cannot be multiplied (1x144 and 256x10)"),
      { ul: [ "No padding: 8 becomes 6, then 3 after the pool. The layer needs 16 × 3 × 3 = 144." ] },
      page("Connections"),
      { ul: [
        "**Back:** PB1.4 — the gradient used in *learn a filter*. PB2.6 — the training loop, unchanged.",
        "**Maths:** each output is a scalar product of two lists of numbers: the patch and the filter.",
        "**Computer Science:** an n × n image and a k × k filter need about n² × k² multiplications.",
        "**Next:** PB2.8 reads handwritten digits with one."
      ] },
      page("Good practice"),
      { ul: [
        "Print the shape after each layer once, before training.",
        "Start with 3 × 3 filters, padding 1, and a 2 × 2 pool.",
        "Train a small dense net first. If the CNN does not beat it, find out why.",
        "Try your convolution on a tiny picture whose answer you can work out."
      ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Size it up* and *Slide a filter*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "NumPy", "PyTorch"], rows: [
        ["one place", "`(patch * kernel).sum()`", "—"],
        ["a layer", "loops over the places", "`nn.Conv2d(1, 16, 3, padding=1)`"],
        ["output size", "`(n + 2*p - k) // s + 1`", "the same"],
        ["pad", "`np.pad(image, 1)`", "`padding=1`"],
        ["pool", "`a.reshape(r, 2, c, 2).max(axis=(1, 3))`", "`nn.MaxPool2d(2)`"],
        ["weights", "`c_in * c_out * k * k + c_out`", "`sum(p.numel() for p in layer.parameters())`"],
        ["channels first", "`photo.transpose(2, 0, 1)`", "`t.permute(2, 0, 1)`"],
        ["to a row", "`a.reshape(n, -1)`", "`nn.Flatten()`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np

row = np.array([0, 0, 5, 5, 0])
kernel = np.array([-1, 1])
print([int((row[i:i + 2] * kernel).sum()) for i in range(4)])`, why: "Right minus left at each place: flat gives 0, the rise 5 and the fall -5.", concepts: ["ml-conv"] },
        { id: "p2", src: P`
n = 28
for k, stride, padding in [(3, 1, 1), (2, 2, 0), (5, 1, 0)]:
    n = (n + 2 * padding - k) // stride + 1
    print(n)`, why: "Padding 1 keeps 28, a stride of 2 halves it to 14, and a filter of 5 takes off 4.", concepts: ["ml-pool"] }
      ],
      fill: [ { id: "f1", q: "Eight filters of 3 × 3 over 4 channels. Fill the gap to count their biases too.", src: "c_in, c_out, k = 4, 8, 3\nprint(c_in * c_out * k * k + @@)", out: "296", answer: "c_out", concepts: ["ml-shared"] } ],
      bug: [ { id: "b1", q: "It should print one answer for each full place: [2, 2, 2].", src: "row = [1, 2, 3, 4, 5]\nprint([row[i + 2] - row[i] for i in range(len(row) - 3)])", out: "[2, 2, 2]", fixedText: "prints [2, 2, 2]", why: "There are n - k + 1 places: 5 - 3 + 1 = 3.", concepts: ["ml-conv"] } ]
    },
    flashcards: [
      ["What does a filter do at one place?", "Multiplies each weight by the pixel under it and adds the results."],
      ["What is the output size of a convolution?", "`(n + 2 * padding - k) // stride + 1`, each way."],
      ["Why does a CNN need so few weights?", "Each filter's weights are shared by every place in the image."],
      ["What does max pooling keep?", "The largest value of each block. It has no weights."],
      ["What is a feature map?", "The grid of answers from sliding one filter over the image."],
      ["In what order does PyTorch want an image batch?", "Batch, channels, rows, columns."],
      ["Where do a CNN's filters come from?", "Training. They start random and gradient descent changes them."]
    ],
    quiz: [
      { q: "A 32 × 32 image, a 5 × 5 filter, stride 1, no padding. What size is the map?", opts: ["32 × 32", "28 × 28", "27 × 27", "16 × 16"], ans: 1, why: "32 − 5 + 1 = 28." },
      { q: "The image doubles in width and height. How many weights does a convolutional layer now have?", opts: ["Four times as many", "Twice as many", "Half as many", "The same number"], ans: 3, why: "The weights belong to the filter, not to the image." },
      { q: "Which data gains least from convolutions?", opts: ["A table of ages", "A photograph", "A scanned page", "A sound recording"], ans: 0, why: "Its neighbouring columns have no natural order, so there is no local pattern to slide over." },
      { q: "What does padding of 1 do for a 3 × 3 filter with stride 1?", opts: ["Doubles the size", "Adds more weights", "Keeps the size", "Picks the largest value"], ans: 2, why: "n + 2 − 3 + 1 = n." }
    ]
  });

  K.add({ tasks: {
    "PB2.7-size": { lesson: "PB2.7", title: "Size it up", tier: "warm-up", minutes: 15, concepts: ["ml-pool", "ml-shared"], requires: ["py-fstring"],
      statement: ["Follow an image through a network, on paper as a designer would.", "The first line is `channels size`: a square image. Each line after it is a layer:", { ul: [
        "`conv filters k stride padding`: square filters over every channel coming in, each with one bias. The channels become `filters`.",
        "`pool k`: blocks of k × k that do not overlap. A part block at the end is dropped. No weights.",
        "`dense units`: every value left joins every unit, with one bias a unit. The result has `units` channels of size 1."
      ] }, "After each layer print its name, the channels, the size and its number of weights (biases included), then a last line `total` with the sum."],
      starter: "import sys\n\nlines = sys.stdin.read().split(\"\\n\")\nchannels, size = map(int, lines[0].split())\n",
      examples: [{ stdin: "1 8\nconv 16 3 1 1\npool 2\nconv 32 3 1 1\npool 2\ndense 10", out: "conv 16 8 160\npool 16 4 0\nconv 32 4 4640\npool 32 2 0\ndense 10 1 1290\ntotal 6090" }],
      hidden: [{ stdin: "3 32\nconv 6 5 1 0\npool 2\nconv 16 5 1 0\npool 2\ndense 120\ndense 10", out: "conv 6 28 456\npool 6 14 0\nconv 16 10 2416\npool 16 5 0\ndense 120 1 48120\ndense 10 1 1210\ntotal 52202" }, { stdin: "1 7\nconv 4 3 2 1\npool 3", out: "conv 4 4 40\npool 4 1 0\ntotal 40" }],
      hints: ["Keep three variables: channels, size and the total.", "conv: weights = channels * filters * k * k + filters, worked out before channels changes.", "dense: inputs = channels * size * size; weights = inputs * units + units; then channels = units and size = 1."],
      answer: P`
import sys

lines = sys.stdin.read().strip().split("\n")
channels, size = map(int, lines[0].split())
total = 0
for line in lines[1:]:
    kind, *rest = line.split()
    numbers = [int(v) for v in rest]
    weights = 0
    if kind == "conv":
        filters, k, stride, padding = numbers
        weights = channels * filters * k * k + filters
        channels = filters
        size = (size + 2 * padding - k) // stride + 1
    elif kind == "pool":
        size //= numbers[0]
    else:
        units = numbers[0]
        weights = channels * size * size * units + units
        channels, size = units, 1
    total += weights
    print(kind, channels, size, weights)
print("total", total)` },
    "PB2.7-slide": { lesson: "PB2.7", title: "Slide a filter", tier: "core", minutes: 30, concepts: ["ml-conv", "ml-pool"], requires: ["np-array"],
      statement: ["Write convolution, ReLU and pooling yourself.", "The first line is `stride padding`. Then come three rows of three numbers, the filter. The rest is a picture drawn with `#` (1) and `.` (0).", { ul: [
        "Pad the picture with zeros, then slide the filter. Do not flip it.",
        "Print the map: one row a line, whole numbers separated by spaces.",
        "Set the negative answers to 0, then take the largest of each 2 × 2 block, dropping any part block. Print a blank line, then that grid."
      ] }],
      starter: "import sys\n\nimport numpy as np\n\nlines = sys.stdin.read().split(\"\\n\")\n",
      examples: [{ stdin: "1 0\n-1 0 1\n-1 0 1\n-1 0 1\n......\n..##..\n..##..\n..##..\n......", out: "2 2 -2 -2\n3 3 -3 -3\n2 2 -2 -2\n\n3 0" }],
      hidden: [{ stdin: "1 1\n0 1 0\n1 -4 1\n0 1 0\n####\n#..#\n####", out: "-2 -2 -2 -2\n-2 3 3 -2\n-2 -2 -2 -2\n\n3 3" }, { stdin: "2 1\n1 2 3\n4 5 6\n7 8 9\n#...#\n.#...\n..#..\n....#\n#....", out: "14 7 5\n3 6 8\n5 0 2\n\n14" }],
      hints: ["np.pad(picture, padding) adds the rings of zeros.", "There are (n + 2 * padding - 3) // stride + 1 places each way; the patch starts at r * stride, c * stride.", "np.maximum(0, out) is ReLU. Cut the map to an even size, then take the maximum of out[r:r + 2, c:c + 2] in steps of 2."],
      answer: P`
import sys

import numpy as np

lines = sys.stdin.read().strip().split("\n")
stride, padding = map(int, lines[0].split())
kernel = np.array([line.split() for line in lines[1:4]], dtype=int)
picture = np.array([[int(ch == "#") for ch in line] for line in lines[4:]])

picture = np.pad(picture, padding)
rows = (picture.shape[0] - 3) // stride + 1
cols = (picture.shape[1] - 3) // stride + 1
out = np.zeros((rows, cols), dtype=int)
for r in range(rows):
    for c in range(cols):
        top, left = r * stride, c * stride
        out[r, c] = (picture[top:top + 3, left:left + 3] * kernel).sum()
for row in out:
    print(*row)

print()
out = np.maximum(0, out)
for r in range(0, rows - 1, 2):
    print(*[out[r:r + 2, c:c + 2].max() for c in range(0, cols - 1, 2)])` }
  } });

  K.add({ cards: {
    "pb27-size": { lesson: "PB2.7", kind: "write", concepts: ["ml-pool"], vary: function (r) {
      var n = 8 + r(40), k = pick(r, [3, 5, 7]), s = 1 + r(2), p = r(3);
      function f(n, k, s, p) { return String(Math.floor((n + 2 * p - k) / s) + 1); }
      return { prompt: "The input is `n k stride padding` for a square image and filter. Print the size of the map.", starter: "n, k, stride, padding = map(int, input().split())\n",
        cases: [{ stdin: [n, k, s, p].join(" "), out: f(n, k, s, p) }, { stdin: "8 3 2 1", out: "4" }, { stdin: "32 5 1 0", out: "28" }],
        answer: "n, k, stride, padding = map(int, input().split())\nprint((n + 2 * padding - k) // stride + 1)" }; } },
    "pb27-slide": { lesson: "PB2.7", kind: "predict", concepts: ["ml-conv"], vary: function (r) {
      var row = some(r, 5, 0, 5), k = pick(r, [[-1, 1], [1, 1], [1, -1], [2, 1]]);
      return { prompt: "What does this print?", src: "import numpy as np\n\nrow = np.array([" + row.join(", ") + "])\nkernel = np.array([" + k.join(", ") + "])\nfor i in range(4):\n    print((row[i:i + 2] * kernel).sum())", why: "At each place: left × " + k[0] + " plus right × " + k[1] + "." }; } },
    "pb27-weights": { lesson: "PB2.7", kind: "predict", concepts: ["ml-shared"], vary: function (r) {
      var side = pick(r, [8, 10, 20]), f = pick(r, [4, 5, 10]);
      return { prompt: "A dense layer against a layer of 3 × 3 filters. What does this print?", src: "side, units = " + side + ", " + f + "\nprint(side * side * units + units)\nprint(3 * 3 * units + units)", why: "Dense: every one of " + side * side + " pixels to every unit. The filters: 9 weights and a bias each, whatever the image size." }; } }
  } });

})();

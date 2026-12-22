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
        "A tensor made from a NumPy array keeps `float64`. Call `.float()` to get `float32`, or `@` and PyTorch's layers will refuse it beside `float32` weights.",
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
      { ul: [ "Two routes to the same number, and the second never uses `backward`. This is how you test an autograd." ] },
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

xs = [-2.0, -1.0, 0.0, 1.0, 2.0]
ys = [52.0, 55.0, 61.0, 64.0, 68.0]
w, b = Value(0.0), Value(0.0)

for step in range(100):
    loss = Value(0.0)
    for x, y in zip(xs, ys):
        e = w * x + b - y
        loss = loss + e * e
    loss = loss * (1 / len(xs))
    w.grad = b.grad = 0.0
    loss.backward()
    w.data -= 0.1 * w.grad
    b.data -= 0.1 * b.grad
print(f"w = {w.data:.2f}, b = {b.data:.2f}")`, "", TF),
      { ul: [ "`x` is measured from its middle, 3, so 100 steps are enough. The slope is the 4.10 of PB1.4, and `b` is now the height at the middle." ] },
      { code: { lang: "python", cap: "the same loop in PyTorch, on whole arrays", src: P`
import torch

x = torch.tensor([-2.0, -1.0, 0.0, 1.0, 2.0])
y = torch.tensor([52.0, 55.0, 61.0, 64.0, 68.0])
w = torch.tensor(0.0, requires_grad=True)
b = torch.tensor(0.0, requires_grad=True)

for step in range(100):
    loss = ((w * x + b - y) ** 2).mean()
    loss.backward()
    with torch.no_grad():
        w -= 0.1 * w.grad
        b -= 0.1 * b.grad
    w.grad.zero_()
    b.grad.zero_()
print(f"w = {w.item():.2f}, b = {b.item():.2f}")` } },
      sh("output", "w = 4.10, b = 60.00"),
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
    """Made-up points: class 1 inside a circle, about 1 label in 10 wrong."""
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
        "`net.py` holds a network with one hidden layer, as in PB1.10, and `rings`: made-up points, class 1 inside a circle, each label with a 1 in 10 chance of being made wrong. In this training set 2 of the 60 are.",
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
        "`super().__init__()` must come first. Without it, PyTorch stops at the first layer with an `AttributeError`.",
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
      { ul: [ "The file holds only weights, so keep the code that builds the model beside it.", "`weights_only=True` accepts only tensors and other plain data, so it blocks the trick of PB2.2. PyTorch still says never to load a file you do not trust." ] },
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
        "The training loss goes on falling: the net is learning its 60 points by heart, the 2 wrong labels too.",
        "The validation loss falls, then climbs. That is overfitting.",
        "After epoch 25, validation **accuracy** hardly moves. The net is not wrong more often. It is **surer** when it is wrong, and cross-entropy punishes that."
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
      run("pit-close", "the [ has no ]", P`
image = [[1, 2], [3, 4]]
patch = image[0:2
print(patch)`),
      { h: "Sliding off the edge — ValueError" },
      run("pit-edge", "the fourth patch has only two numbers", P`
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


  /* ================================================================
     PB2.8 Project: a digit recogniser
     ================================================================ */
  K.add({ concepts: {
    "ml-image": { name: "Images as rows", lesson: "PB2.8", about: "read, scale, flatten, and look at them" },
    "ml-misses": { name: "Reading the mistakes", lesson: "PB2.8", about: "a matrix of ten classes, and the misses themselves" },
    "ml-group": { name: "Splitting by source", lesson: "PB2.8", about: "one person's rows stay on one side" }
  } });

  /* 320 of the 1,797 images that ship with scikit-learn (load_digits):
     E. Alpaydin and C. Kaynak, "Optical Recognition of Handwritten Digits",
     UCI Machine Learning Repository, 1998, doi 10.24432/C50P49, CC BY 4.0.
     Changed here: a balanced selection, each pixel (0–16) one character, 0–g.
     Lines 1–180 train, 181–220 validate, 221–320 test (from later in the file). */
  var DIGITS = P`
4 0001b00000078000001d6220007f098005ga0g6004fgdg100003fa000002g400
6 000cd000005g800000dg300000ed000000fc720000dgdg30007gbf800019fb30
2 0004fc00003gfe00008d8g000016fb00018df10009gg500003dggb500003bg90
7 0078dgf100774bc000008d100488ff6002bff400000g5000009f100000d50000
3 007fd10008d6f400021dd000002fb1000001cc1000001a8000845e90007dd900
5 00ca000000egge0000dgfa1000bgg70000047g7000004g900054cg40009gga00
9 00bc000002gggd0003gcae0001g1cf0000dg9f20000309b000009f40009cd300
0 005d910000dfaf5003f20b8004c008800580098004b01c7002e5ac00006da000
8 009e810000ceec00009a0f40003gce20004gg20003g8ad2001f13g8000bgfb10
1 000cd500000bg900003fg60007fgg200001gg300001gg600001gg600000bga00
8 0048g500009g8b00005a0d20000d4f200009g800008fe50000g5e400006gc100
4 00099000003g900003ea02000ag57f1002bfgd100007g3000006f0000004g500
7 003cgg6000ab7gb000002ea005b89g3009gggg900149g600000be000004g5000
0 002fd30000afbf0003g60a0004g8038008e3048003f1037000eb6e50004cf600
1 0000cd100008gf2000aggc0004gggd000474g6000001g8000001g8000000cc00
2 0001ee30000abd8000070d8000007f10048cf40006gg6000002cc4200001dg50
5 03f8860004gggd2003g9200002ggf3000076c9000001ea00005ef20001fe1000
9 019gd70007e4ac0006f9gb00009b7e0000000f2000000b6003d85e50009eda10
6 0009a000007g700000dd100000f7000004gfc70002gc4ba0008e59e00006ce90
3 00afe4000046dg200003g9000001g6000000ac0000001g4001956g7000ecfb20
2 002gd100006fg7000036g8000003g600001dd00006eg400009ggda30004bfga0
0 004eb00003ffg90008d03f1008c0086008c0088005d1088002fecf60005gf800
7 002bg40000c9bf1000204g0000028f1004gggf700364g3000006b000000c7000
6 000bg800006gd300008g800000dg200000fg500002ggg50001agge00000cgf00
9 000ce100009ga500008d5e00002egg4000004aa0000004g0002649g0001bgf70
5 00fggc2002gfcc3004g8000008gc400000cgg0000003g8000269g80001fgf300
3 04eggc1002c7eg600005ga000004g7000004g6000001fb00018aga0005ggf100
4 001a9000009f400001g5000004g14e4004gceg500017g9000002g400000ad000
8 005ef400008gge00005gg900000fg100001gd00000bfe50000cc8f10005ggg20
1 000bg500000ag500004gg5000bggg300058eg200000eg200000bg2000008g800
9 005d400000fee50000c78g10004dgg1000000f2000000e6000278g40006cda00
6 000g7000006g400000bf000000cc000000fgg80000cgdf8000cg7df0001bgf90
0 002c400001cgg30007g64d0008g60d5001g5079000g808c000deega0004ef700
2 006da30005fbgb000260gc000000gc000007g600005fa00000bg8400008edc40
1 00005e3000009g800009gg5001dfcg1004c3af000000bc0000008c0000005d40
4 0003g300000agb00004gg80002ecg5000ageggb005cdg8300002f3000004c000
7 00age10000egg7000015g700002agb6007ggfc700bafa000006g200000d90000
5 02eggd5007gd88100af000000ag0000007g6000001cg8000018ga00003gf1000
3 01bce60001648g7000003g500002e9000004g7000001ed000001ce0005cf9100
8 002dd100008ge400005ga840001gga2002fdc00005c3f10000e3d400003fd100
1 00007e700003gg90006fgg6005gggg200488gg000003gg300001dg0000008f00
0 002fd00000dgg90005g96g4005g31e7006g40g8003gc6gc000eggg40002df800
7 008gd000007eg400001cgdc100bgge9000age100000e9000003g100000c90000
2 003dc20000edfb0000708f000000d6000003g400000db000003gc810003gb800
9 00af700004gdbb000agcfg4003cceg400000ag4000009g400044ff0001cfc300
8 000ac300008gfe00005gag10005gga1001gcg80001g34g4000cb4g90002aed40
6 002eb00000ag100001g9000004g5000005gccb1004geaeb002fa6ga0003fga10
4 0002f800000bg400009gg00003fgg0000cggge6006cegc500008d0000002e100
3 02ege40004b5dc000002f7000004g4000001dd1000002g400013bf2001cg9200
5 02ggge5009gb683009g2000003gd1000008gc000000cg400001bg60004gg8000
7 006gggga006a8eg300004g80002aef60006ggg70000f9000006g600000ad1000
6 003d600000af200002f3000004e0000004eegd2003g914c000ea5bb0003df800
1 0000ad700005ggb0004egg7003eggg4007gggg40002dgg30000bgg000002dg10
3 005bgg8000fe8cf000002e900000bc100001g5000001e9000014f900007gb200
2 004eg40003ggg60008gcg700035cf000000fc000006g2000008gc510004ggf40
4 000c4000006f200000g5044004f23f9002fggg400028g8000008f000000b9000
0 002ed00000aff80002g74f0004g40d7004g10a8004g51cb001fedg30003cd500
9 006cd50002g98f2008c03f8004fcgd100022g6000001g1000005g000003ge000
5 04d9830005gecc6008g1000003gb1000008g9000000ag000011ce00004ee3000
8 005ef20000de9a0000f82f3000bc9e20007ge20000deg40003f8ea00006gg800
2 005ff20003g9g5000591g100000a9000001g30000099000000be7620006ggf20
6 002c800000cd500001g1000002e0000002g5aa4000ge86d000d924e0003agg70
3 02bgf2000cfcg4000336g200002fc000003ggc1000016fa0006c8eb001gggb30
9 004cgc0005g84c200c600d4006gdgg7000341880000004c000892990002dgf30
0 009gfe1001ff5a7006g1018008d004800760066005900d1000g5cc00008fa100
5 0038990006gc85000bd0000009ga50000038da1000000a7000524d80007ge800
4 004g600000cf100001gb000008g307400cg6bg7007ggf300004ga000004g6000
8 005cfa1002e7497007f70980015fbd30003fg50000f9c70000f58c00004egb00
7 003bgg40009ccg9000001g800009eg90001gge500006g400000be000001f7000
1 000ad000000dg500000gg400003gg700007gg900009gga0000agge0000157f80
8 004be40005d4970007aad200019gf20000879c0000c01e5000b60780002fgf40
0 003bga0000agae6000f70b8003g2088004c0098006f10c8003fa8f40005ce900
7 008gg10001cag5000003g6000006g20004cegc500cggec50006d000000b80000
1 000cf200000dg800000eg900000dg600007gg30001ggg100008gg2000009g700
3 00cggd1004f9cg200020bf00000cg4000008gd1000006g6000466g6000cgg900
6 000bg200007g820000f7000000g4310001gggg4000ec46c000ag5af0002bgc80
2 00agg70006f9ec000350d800000ad000002g400000c8000000gdb83000cggg50
4 0007c000003e600000b8001004g31aa008gced3002cag5000006g0000006d000
5 005bgc0000gc430004g6300004fgg90000003g6000000b6000018f10006gd100
9 0005dg80008f67e002g11ba004gfgg6000445f10000098000002f1000006a000
0 004dc10002fegd0006g46g5008f10c8008c00c8005d01d8001facg30006gd400
7 002aacfa009gc8f600d904c101g31d20005097000003d100000c7000000e2000
3 008cce3000bbag2000009d00000egd0000088g4000300g4001g99f2001bef300
6 001be600004ge40000cg200002ggc50007gggg3003f50fd000bgega0000cd910
9 003ea30000aedf1000c44g40006ffg8000188e80002009b000ga8cc0007cee60
5 01889d8002ggge9003g2000005ggf10005a8f5000000d70000fcg20000bg9000
8 001be50001ge6d1009e20g4005d06g1001fggc00005e3d40003f7g10000bg800
1 0018g700003ggc0001fggc0003cfgc000008ga00000bge00000bgg100005d700
2 007d300000fgb00000e5f3000062e5000000c8000006g440007gggg3006f6991
4 0004c000000cg800004gf80001f8e70006g8ee400agggd100002g4000004d200
7 001bcde5007fbag600a702g201g10c8002b04e100001e4000008e000000f7000
2 007f600004g9e30002e0d6000020ba000000d6000005f700009gggf0006f7461
5 00389be1009gggd000g5800004ggg60002929a0000008800008cd500005da100
9 007ea70005gege0007b09e1004e7bg50009ffc800001189000ebaf90009dd900
8 0046b50002e72f0004800a2000e88d1000fag70001a01a4000c20680006ab710
3 003ed00002g9g20004c3g000029fga10000b8g6000600c8000ea5g70003dgb10
6 002cg600005gc40000fe000002ge880004ggdf8004gb1cc000bgcef00018cc60
4 00059000002ee200006ebc0003f3ba0008b0da200agggf30004af00000089000
0 002f8000007ef80007f33f0006g1098004c0088000c30c70009ddf100019c500
1 0002gf300008gg40009gge0007gggc000008gc000007gc000004gg700000dg70
1 0007gc00007ggc0003ggg80007ggg800000bgc000007gf000006gg500006ff20
3 009a200008gga0000774g2000008g500000age2000002e7000ba4bc0008egf60
2 01bc100008gc90000787c0000114e0000005b000000b900001eggfa000db8c80
4 0005b000000ad000000gg600009cg50002g4g70009gegg30038bg8100005d000
7 002888c200cgeef100e90c6000a28b000002e30000098000000e4000003f0000
9 005df60002g9gd0004e0ag2004fbfg10007a3d8000300c5000db4g40007egb10
5 00bffg9004ge893004c0000006gf300003bbc0000002g00002c9g00000bg8000
6 000bgc10005gag4002fa081005g9100008gg900002gag60000bgg7000018d000
0 003b600000aeg20003f1bb0004c02g2007c00c8004e01f8002feff10005de500
8 008b8a0003f8cg4003c03g2000bafa00004gg60000794g0000cb5g00003a9300
8 0009g900003f5g00007c7c00001gg500002ge10003g89b0000cd4c800008ege0
5 00dgggd004g9854009f782000bggef1001304g4000008e0000b8g60001fga000
6 003cg60000dgc40003g9000006d5400008e3g20004g4d70000bbbe00003cgf00
1 005e1000009g400000cg400000cg8000009gb0000008g2000038fdb8005gggga
9 003afe4002e79g8007c3eg0002egdg0000000g0001300e0005f82g00004bgf00
3 002bc10002e998000ac0d6000652d200000a90000001a91000670c60001cgg50
4 000ca000004g500000f72e1006g29gb009e9gf6005ggg100002bd000000cd000
2 003bd10006gbd6001g80b4000440g0000005b00000089000000c9450001edcf5
7 003fgg60003e7f3000004e000029fge0007ge62000088000002g2000005c0000
0 004fe40001e8ad1005d00g3006c00d3007c00e3001g00e3000abce00001bc300
7 004fgc000069ca000000a9000024fa4002fggf70008d9000001g4000006d0000
1 006g4000004g9000007gc00000dgf00000dfg2000012f8000069efd7005fggf3
5 009ggd2002f233000790140008c7de7006g805800130096000341f00007gc700
0 000g600000bggb0004gbde0007c13d0004a00g0002e01g1000979e00001bf300
3 0007da0000ad5d0007c088000663f1000002d90000000b70005912c00009fg90
4 000ca000004g393000e76g2003f2aa000a91gca00ebegb1009gf9000000e8000
2 009fd00005e7d2000ca1d0000476b000000a6000001f0000009b065000bgggg3
6 002dg80001dga70005g9000007g7000009ggd10005g6e90000dcef00003cgb00
9 002bd40001d78f0006b05d000972ee0003ef8f1000000b5000b70a70004aff30
8 0003ed30000c9880000c8b600007eb10018cf50006e04c00007c1f200003df20
6 001c2000006d000000b8000001f1000002f2ed4002fga5e0009d49e0000adc30
1 005a8800000ggf20007ggd0000agg400009gg00000agg000008gf000002b9000
5 006dfgb000ab885002d0000004b7850007geae2001712c300058e600008c5000
0 007gf40000eg9f2001fc198004g007a007d00ab007c02f6003fcee1000age400
4 0001f500000cg000007gg30005g8g8300bgcggc00bgfg7200142g0000002e000
7 002bggg4005b88g100000e60002adgd000cgg9200025e000000b9000000g6000
2 02bgf2000cgfg4000232g400000ae000004g500000cc3b9000gggg6000efc500
8 005cg70005e49f5004d6e62001eg200003fc900005c0a70003f42f00005ee700
3 0029d80001eb8e0009e0e6000024f0000006cc200000099000ed4ab0003aef50
9 00017fb0000b83d000a62cb001gcgg7002ge7c2000003b000000790000009600
7 0016cg9000afad9000210e200006cgf0005gge700036f00000079000000b2000
4 0002e200001df60000cfcb0005g4f6000cf8ggb006ggg8200026g0000002e000
9 00017ce1001d84d000ag9fb001gffg3000b93e00000059000000780000008600
6 001a0000004f000000ab000000d9320000dggf4000dd64c0009b59f2002cgc60
3 006egg2005gdbg000072fc000007gd1000006fa000000f90003b8g60007gg800
5 00fcb62004gfcca007e100000ac3100008gge2000188g800001bf20000dg6000
0 001dc100009ggc0000e60d3006a00a6007d0098003g13e7000bggg10000bg600
8 003cb40004fdcg0009e00c2000db7f30000fg700005gae2000bd0880002cgg70
1 0038bb10003ggc00002fgc00000gg700001fga00001gg600003gg500002fg600
2 003cgg3002ggbg4008e2ag100553g400000bc000003g5230003gcf60000fg800
5 00bgggg205ggea4005g5000001fa0000006g80000009e0000005g30000agd100
3 0069b9000dgfff000452f6000003f60000006f60000005c00005dg90003dc710
6 0006b000000fa000007f200000g6000003g7550002gd9db0008d75f30005bdc2
0 003b710000afee0002ga1c4002g3048005c0068001c00b9000f9ef10004ff400
2 007ff50006gcgc000170ga00000af000001g700000ad151000ccdf3000agd300
8 003df50001fdaf0002g3290000cde70000ag900001g49b1000f30880003cfc70
7 0008ef70004gcfe000110bc000246ef004gggg5008c7ec000004g300000b7000
9 00019g90001bdec101fd4gg302gggfc000784e5000005e00000089000000c600
4 0005b060003f76g100d91d7006f26f000ea0ec300eggge3005bed20000079000
1 005cc81000aggf0000bgg80004ggg40003gga00000dgg30000dgg000002ac000
8 002ce80000ddfc0005f2a60002ede100000bfd10001f3e70006d1g40001cgb00
0 002df80000aeab8000g1009003d0008004c0018005c00a0000f87a00004ee100
5 02cdgg400bgd74100de0000001fc0000006g3000000d7000035g700003df0000
4 0003f500001fb00000af230005g46g100af49g200cgggd200147g4000004f000
3 01cgd20005e6dc000003f700002g8000001cgb1000005f7000604e7000ggf810
7 00dgf20005e5f7000020c7000059g700008ggga0002g3000008d000000f70000
1 001bf800000fg800000dga00000gg600002gg600005gg500005gf100002ff300
6 006d000000fc000000g6000003geb50005gcbg6006g92g9000de8g80004fgd20
9 002aab0000a99g0000e06f0000be9g1000000d3000000c300a950f10002egd00
2 03gf600005eeg0000006e000000db000005g300001ea000009g88a5004ggge30
4 0001d200000ce000006e000001e5000009c0c7000ce6ge1006ggg5000003e000
0 007fe80001f75e5000f80a7003g60c8005g20c8004g31g4005gaec00008ff200
1 01dda00001dgf00000cgg00000ggc00000fgd10000fgb00000ggg50000egf810
7 005ggg9000164ce000000f900046bg1000fggg90002ab010002f300000ba0000
8 0018ee2001dggg5007gaag4003gefc00003cga000009gg30000fgg40000bgc20
6 002g8000008g600000fa000004g2000008ggge2008g74g8001g96g40003cgc00
2 05gf500002cfg000000ee200002g900000bg200004g800000dgb883006gggg70
9 0019db0000abcg1000f4cg1000cgbf1000000e0000003e0004c8ab000029g600
5 007d860000gfgea004gd100001ag90000005d0000005f000008b8000009g3000
3 007ggga000aa5cg200007f60001dgd000007cg6000002g600029be10005gf500
7 004fgdda00cdafe202g62e6001509b00007cge60008ffb20002g8000007f4000
6 002e5000009c000001f1000003f0000006gggd1002g847b000cb18b0003cgf40
4 0001f2000005f040000d81g3005f25f005fggg800ecceg200000cc000002g500
9 01cga10008c3b8000cd6c80003fggg1000000d60000006b000d005c000cggg80
2 008c500003g8c10000e0c3000030c3000003e0000005c000005g644000eggge0
3 00egf3000065d8000008g500000bga0001304f8006f009f005g56ee001bgge20
1 001e2000000g5000000ea000000bg1000003e60000008c0000aedg83002bcfgf
0 006gc10003g59d0005c00c6008e2078007c2048004c0097003g57e20007gd300
8 00ag800007d4e70007d27800007gg50001cdf60003g24d6004g41bc0007fge20
5 03abcc6008eb884008a7300008gef4000220690000004c000184aa0002fgd200
1 003da100003gg400001gg200006gg100004gg100004gg300007gg000002eg500
7 003fggc000cc7g6004c09d000011d700008dgg6000cfc610000f5000003g2000
9 00cfd20001g55d00017d084006bddf40019ccd1000000b60000005e000adcf60
5 017fgge00agb631007ggc00008gcg4000140d8000000f8000007g20000df5000
6 0019f100009e400000g3000006d0000004ecgd3002fd43d0009824g10009cc80
4 0008e000005g719302fc0dg409gaagb004fgge100001f9000005g300000be000
2 008ff20002gdca0003f19b000001f800000ad100008g700006ggd7610075cgf2
0 005f900000f6b60007900e000590086004d0048001g004b000f75g40002ff500
3 007ef70006g87g400b61ae100104g6000002bd1000000b7000348e3000adc400
8 02fc100004gdd00000e3fc50005ggb0002dde20005d0680004b01f0002cgg700
5 019ggf3008gc883006g9300008ggg4000364db0000008d000058fa0000bgb100
6 0007b000001ga000007b000000b8110000cggf5000eb01f0006b13e20008gg70
0 005g800000a5c60004e02d0004a009800580088002b0096000f68f10004dc300
8 00af800000g4b35000e57a70004dcb00002ec00001e7c40007a03c0001abca00
1 000fc100005gg600002gg300002gg100006gd000001gg200003gf300000fg100
7 006gdce100e44f400170a7000002d100029egc00046f24100067000000a40000
4 003f700003fb117008g20df008gdeg500089fd000008g200000cc000003g4000
3 01cgg9000bf97g300d31af10000bg8000005fg5000000ad000748f9000dggc10
2 00ag800004gdg30000c1b6000000c8000000e5000007g640005gggg400bf9860
9 007cb10000ca5e0006dd3f00089bg80001ba9b1000000d6000000ac0008cgd20
7 004dgg7000fa7g1007c0c7000953g20002bggc7005agc830003f2000006e0000
8 03g9200003gdc00000cbea60002fga20006ef10003f4970006d1a90002bce400
6 000d6000005g800000b8000000d4000000efge5000d700d100a605e0002dcf40
0 004ee20005gb7a0004g40b1007e1075004a0077001c00c3000966d00000ae400
2 005gf30000dfe70000d4d8000000g5000007g000006f900002ggg9d300529ge3
4 000b8000008f202102g504g305g8bg9004fedg200000aa000003g3000009b000
9 002c9000001f7900000b1e1000a8bd10009eg90000001a30000003e2005edea1
3 01cgd7000cb44f0008306e200009g80000015d3000000780000009a000aade10
5 00agf82009gc89300dg9000007gga00007d8g4000001g500002cf10000dg6000
1 001be500000fgb00005gg800005gg500004gg300009gg200008ge000002dg900
1 0004fc00005fgb0008ggg4000ebbg2000007g0000009g2000009g3000005g500
6 000ed100004gb00000cg100001fge10004gc8c7002f808g200ae9ff1001ege20
3 02afgge007b46f900006fc00003g9000005g8000000bf2000016g20001gg6000
2 01dgf6000af9bf000790cc000000f6000008f100002fa00000aga9g200dgfb40
4 0001e500000bb000009c100005f102400e700da00fgggg500388fa000003f200
8 005cga0006gd3f100b855a0004b2c200006g6000002f8000008d8000005f4000
0 028fga000bga4f100cd00d500bd00f7008g00f6006g15g2002g6fc00007ge100
5 002cgg7000ad783002f600000be7510005gggf6000444e8000047e50002ff500
7 00cggc000064ad100000d9000059ggc003ggb300007d000000b8000000g30000
9 009ga20000geba0001g9cf00007fgg80000a6ga000001f9000017g80006gge10
6 0009d000003f400000cb000000gb840000fg8c5000ed01f1008c04g20008cda1
0 004df60000fb2e2003e10c4005c0095005500c2004902d2000d2e700005g7000
7 005ef20006gaf800014088000017gg8000dgg400006a9000000d4000005f2000
4 0007e000004g500000e900a307f009f00cf8afa008fcgc100005f3000009d000
9 009gga0002g9bb0000f7cg30007gff7000000aa000000ba000b26g60009ggb10
3 00aggb0001b76g300000af000000f7000000f90000007d000054ag0000agga00
2 01dgg50007a4ac000000b7000002f200000c7000006c100000g3153001fggf30
1 003cc300004gg400005gg50000bgf00000cge00000dg9000007ga100005de400
8 00dggf2000edbg2000bdf600005ga00000aef00001e3f70006b0f60001dgf300
5 047dgg400bge92000e5000000c80000009c0000002dg9000013eg30004egd000
6 000gb000006ga00000bb000000cfb50000efcfb000cd00g5006f4bg4000dge90
8 0068fd1001ggbf4000f98f2000agga0000dga00004fac00002f5f000008ga000
9 006e760001e6dg1005c09g3001fedb80000008800000078001e21c10004df500
0 000gb10000dga90002gb1e2003g1087004d0089003g10a9000a83g40001bgd10
2 004gg40000cb7b0000925c0000007b000000d6000002g100001ffa10005g8bb0
7 009dgg4002c54e4000005d000003dc50000dec80000d6000004e100000e70000
4 0002f800001fd300009d100001f605b007e01f8008f9fg3001bgga000002f500
5 02gggg3001gd640009g3000009gd700003bdg90000007g1002b5ce0003ggg500
1 000gd000000ff000000gd000003gb000002gc000003gc000001gc000000cf100
3 01dgg8000bd4d7000717g100005gf90000368f80006107d004g52da001cggb10
3 00dgg90002g77g000040ba00001de3000007fb1000012da000891cb000bggf10
8 006cd70000gagc0000d7g900001fd000002gd00000a7a20000d4d300007f9000
7 018gf00004d5g0000000g0000017e62000cged80008g4000005f000000e80000
6 000g6000003g6000009g000000cgc91000fgedc000ef70f6009e47f8001dggc1
9 008gd20002g8be1003g1cg5000cggd90000429e0004508d001gb1d70008fgf10
4 0001bc000009d100008f300002g615200cd8dg900ggdbg600340be000001gc00
2 007ge300009ebf0000150f5000000g5000003g400001ce10005cgge1008gead3
1 002ee000001fg200000eg300000ag500000ce100000dd000001gb000002fc000
5 0049dd0001df62000097000000d3400002ggg80002b30a4000254f10003ce800
0 00age20003g98e0005g32f6005g30ca007e00cb007g13g5004g7cb1000age300
6 006e100000ca000003g1000005e0420007gggg5004g609b000e85d90005dgc10
7 0019ggg1008faed000e60e6000626g30000cgga00006g8000007d000000e6000
0 002fd200008gfc00009e1f5000ed0b9003gb0c9002g32g6001dbfe00004gf500
9 00bggc0003g7eg1000fefg60002a9f90000009a000000c80006b6f50009ggc00
8 004cd50003f8af2003e22f3000agg7000007df30002b1c5000791e20004gg700
3 00cgf10005gaf8000173e600000cg7000003dg6000400fb002gabg7000agga10
5 01cccf6001e5541000c0000008ggf80001445c7000000b400272ac0002gf8100
4 000c7000006f110001e8a80006f0dc600efcgg900agfg810000ag100000c9000
2 03gf10000agf60000dad8000013ba000000f8000004ga57001dgggg002efb830
1 0000bf100006gg2003dggg0009gcge000130gd000000ed000000cg5000008g70
4 000e8000003g300000c9970006f1eb600de8gg7008ggg300001be000000ee000
5 00898c8000cea85001e2000006gcc80001447f7000000a7001c49f10009ge300
3 01cgg90002e59e000001cb00000cg60000028f5000200b9004e44e6000fggb10
6 000e4000006d100000f4000004g7420008gb9f5005e10a9000bc5d50001dg900
9 01ad920002c4ca0000e5bb0000288f2000000c50000004c0004108b000bgge30
8 0004ee10003eca4003d4086003f92f10002agd000000ce400002c9300002ge00
7 002dg90000cc7g3001e30g400004ag60000dgg900005d100000b9000001g4000
2 02fd10000dce70000866d0000005f000000ba000002g500000bgdec003ge8870
1 0003cc20007fgg0004f9eg300200eg000000eg000000fd000000ge100003gd20
0 002f500000bgg60003e37g30078008800580048004c0088000e98g20003ef600
2 005d700000cce20000c0c6000061f3000006b000005e300000bg82630048agc1
6 00069000002f8000004g5000009c7c20009gfd6000de2d6000efdg40001aga00
9 006ggb0001g88g60008gegb000143a800000097000001e100047b900009ga100
0 00ad500003ggga0008g16g5008b009c00a8008c008b008b003ga8f90009gga10
3 004gg9000019ag100005fg10000ag5000002g6000000aa0000b8ce10005dgf00
1 001fe10002dgg30005ggg40004ggg100007gd000005gb000004ga000002gb000
8 002bec3000ee9f8005c05f2003gbf300001eg400000f5f00001gab00000fd200
5 0099cc0000ea830000d6300000dgfc2000000590000002c000512b8000aggb10
4 001c7000008e100000f7035005g04f4005gggf2000bcg8000005g300000da000
7 03dgd00009d8g510008egg50008gf200002g7000007g400000f9000002f30000
8 0009ga00001f5g3000d40f5000fbeg2008ggd50003ff1000009ga000000af000
0 002gc10000bfdb0002g90e2004gc0b5004g60c7000f11f9000a9af20002dg800
2 02dgc00009fag3000575g300000ae000005g700000eg137103gcagb100dgd710
3 009gga0000999f0000006e000002f700001eg400005gg8000006g40000bgc000
7 007eg50000gcfc000030e900005cgfa008ggd600039g600000ac100000c50000
9 0004bff201agdee205gggge000988f9000001g200000aa000001g6000003g200
1 000c9000002gg000003gg100004gd000003gb000005ga000002ga000000bd000
6 0009b000001gb000006g100000bb671000defg8000cd55d0006e8fc0000agc20
4 000e5000005g500000dc013004g51fb00af4dg3008ggga0002bcf100000g9000
5 00agge0004gea8000dg810000cggd2000389g5000003g600005cf20000cf5000
0 009db10000649e1000150b4000de075003e10a4003e02f1002d8cb00008ea100
5 00cggf3004gg62100eg4000009gg5000007f8000000cb000005g700000ef0000
9 0008ae3001dd9c8006g88g4005ggg9000058ec000003g500000f8000001c2000
6 001d2000009e200003g7000003g7000005gg810003fbed2000agagf0001aec70
8 002ab100005e3c00006d3f00008ff90002gb900002e2a0000076d000001f6000
3 008fg60000dddd000026g9000003g2000000aa0000005f000074bg10007gg800
4 00008a000000d6000005d000002e3aa001efag600eecfg2003008e0000005a00
2 008g800000agg3000024e4000008e000005g800002fe763005gfgf3000ad8200
1 004ege1002egg80004gge30004gga00000cdc00001egf30000aggc000029fg80
7 007ggf50009cfg7000009f10007cff8001gggd50000ea000005g2000008e1000
1 00bfc100007gg70000cggg1000dggd2000egg40002gge00000ege000008gd100
5 003ege0003cg81000fgc00000agg8000007bf1000007g100008fg200004g9000
9 018df50008e7ge000ac1ag2002cefg4000044f800000099000971ac0006dgf60
2 04ff800008ggg3000101f5000000b6000003f200004fge6006ggfb3007eb0000
0 001df80000be8f0002g30d2005f00a5003a00a5003d01f3000cabb00001cb400
3 006bgd5002ggggc000005g40000af500009g300000dgd1000005ge00005eb600
6 005g500000ce100000fa000003g9100007ggg90001ga8g6000ce59d0004ffc30
7 002eg800004cgb000000gc000003g900025agc200gggge30044ec000002g7000
4 0000d8000005g300000ea29001bd0af00cf57ea01fgggg400443ae000000f700
8 007eb00001gd221003g94d40007gge0000bgg90000g9af0001g25g40007fgg30`;
  var RECOG = P`
import numpy as np
from net import Net, cross_entropy

LEVELS = "0123456789abcdefg"        # 0 is blank paper, g (16) is solid ink


def load():
    """Three parts: 180 to train on, 40 to validate, 100 to test."""
    X, y = [], []
    with open("digits.txt", encoding="utf-8") as f:
        for line in f:
            label, pixels = line.split()
            y.append(int(label))
            X.append([LEVELS.index(ch) for ch in pixels])
    X, y = np.array(X) / 16, np.array(y)
    return (X[:180], y[:180]), (X[180:220], y[180:220]), (X[220:], y[220:])


def fit(train, val, hidden=32, rate=0.3, epochs=60, seed=0):
    X, y = train
    net = Net(64, hidden, 10, seed)
    rng = np.random.default_rng(seed)
    best = float("inf")
    for epoch in range(1, epochs + 1):
        order = rng.permutation(len(X))
        for start in range(0, len(X), 20):
            rows = order[start:start + 20]
            grads = net.backward(net.forward(X[rows]), y[rows])
            for name in grads:
                net.params[name] -= rate * grads[name]
        loss = cross_entropy(net.forward(val[0]), val[1])
        if loss < best:
            best, net.best_epoch = loss, epoch
            kept = {k: v.copy() for k, v in net.params.items()}
    net.params = kept
    return net


def predict(net, X):
    return net.forward(X).argmax(axis=1)


def picture(pixels):
    for row in pixels.reshape(8, 8):
        print("".join(" .:o#"[int(v * 4)] for v in row).rstrip())
`;
  var DF = { "digits.txt": DIGITS, "net.py": NET, "recogniser.py": RECOG };


  K.lesson("PB2.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "The goal: a program that is shown a small picture of a handwritten digit and says which it is.",
        "You have every part already: a network, a training loop, validation, a confusion matrix. A **project** is putting them in the right order, and then being honest about the result.",
        "You do it twice: here with your own NumPy network, then with PyTorch on your own computer."
      ] },
      { h: "The data" },
      { ul: [
        "**Source:** E. Alpaydin and C. Kaynak, *Optical Recognition of Handwritten Digits*, UCI Machine Learning Repository, 1998, doi.org/10.24432/C50P49.",
        "**Licence:** Creative Commons Attribution 4.0 (CC BY 4.0): anyone may use and change it, giving credit. creativecommons.org/licenses/by/4.0",
        "scikit-learn ships 1,797 of the images as `load_digits()`. Each is 8 × 8, with ink from 0 to 16. Its notes say they come from 13 people.",
        "**Changed here:** `digits.txt` holds 320 of them, the same number of each digit. A line is the label, then 64 characters, one a pixel: `0` to `9`, then `a` to `g` for 10 to 16.",
        "**Split:** in the file's own order. The 180 training images come from its first half, the 40 for validation from further on, and the 100 for testing from after those."
      ] },
      page("Core idea"),
      { ol: [
        "**Look** at the data.",
        "**Split** it, and put the test part away.",
        "Score something simple: the **baseline**.",
        "**Train**, choosing with the validation part.",
        "**Test once.**",
        "Look at the **misses**, one by one.",
        "**Report**: the score, how sure you are of it, and what it does not cover."
      ] },
      run("look", "step 1: counts, sizes and one picture", P`
import numpy as np
from recogniser import load, picture

train, val, test = load()
for name, (X, y) in [("train", train), ("val", val), ("test", test)]:
    print(f"{name:<6}{X.shape} each digit {np.bincount(y)[0]} times")
X, y = train
print("ink from", X.min(), "to", X.max())
print("this is a", y[0])
picture(X[0])`, "", DF),
      { ul: [ "An image is a **row of 64 numbers** to the network. `picture` turns it back into a square, for you." ] },
      page("Rules"),
      { ul: [
        "Look at the images before training, not after.",
        "Scale the pixels to run from 0 to 1. Whatever you do to a training image, do to every image.",
        "The validation part chooses the epoch and the settings. The test part is used at the very end.",
        "Always give the baseline beside the score.",
        "Give the number of test images as well: 90 of 100 is not as certain as 900 of 1,000.",
        "If several rows come from one person, keep that person on **one side** of the split."
      ] },
      page("Variations"),
      { h: "Step 3: two baselines" },
      run("baseline", "guess one digit, or compare with the average of each", P`
import numpy as np
from recogniser import load, picture

(X, y), (X_val, y_val), _ = load()
print("always 0:    ", (y_val == 0).mean())

means = np.array([X[y == d].mean(axis=0) for d in range(10)])
far = ((X_val[:, None] - means) ** 2).sum(axis=2)
print("nearest mean:", (far.argmin(axis=1) == y_val).mean())
picture(means[3])`, "", DF),
      { ul: [ "The average 3 still looks like a 3. Comparing with ten averages is already a good recogniser, so the network has something real to beat." ] },
      { h: "Step 4: train" },
      { ul: [ "`recogniser.py` holds `load`, `fit`, `predict` and `picture`. `net.py` is the network of PB2.6." ] },
      { code: { lang: "python", cap: "recogniser.py: the loop of PB2.6, keeping the best epoch", src: RECOG.slice(RECOG.indexOf("def fit"), RECOG.indexOf("def picture")).replace(/\s+$/, "") } },
      run("train", "64 inputs, 32 hidden units, 10 scores", P`
from recogniser import load, fit, predict

train, val, test = load()
net = fit(train, val)
print("weights:", sum(p.size for p in net.params.values()))
print("best epoch:", net.best_epoch, "of 60")
for name, (X, y) in [("train", train), ("val", val)]:
    print(f"{name:<6}{(predict(net, X) == y).mean():.3f}")`, "", DF),
      { ul: [ "More than 2,000 weights and only 180 images: it can learn them all by heart, and does. Only the validation score means anything." ] },
      { h: "Step 5: test once, and say how sure" },
      run("test", "the net and the baseline, with a margin", P`
import numpy as np
from recogniser import load, fit, predict

train, val, (X_test, y_test) = load()
net = fit(train, val)
X, y = train
means = np.array([X[y == d].mean(axis=0) for d in range(10)])
nearest = ((X_test[:, None] - means) ** 2).sum(axis=2).argmin(axis=1)

for name, guess in [("network", predict(net, X_test)),
                    ("nearest mean", nearest)]:
    p = (guess == y_test).mean()
    margin = 1.96 * np.sqrt(p * (1 - p) / len(y_test))
    print(f"{name:<13}{p:.2f} give or take {margin:.2f}")`, "", DF),
      { ul: [
        "The margin is a rough 95% interval, as in PB2.3, from a formula instead of resampling: `1.96 * sqrt(p * (1 - p) / n)`. With 100 images it is wide.",
        "So the honest sentence is: *the network did slightly better on these 100 images, but not by enough to be sure it is better.*",
        "Both scores are below their validation scores. That may be chance, with only 40 validation images. There is another possible reason: the test images come from a later part of the file, perhaps from other people. See *Under the hood*."
      ] },
      { h: "Step 6: where it goes wrong" },
      run("matrix", "rows are the truth, columns the answer", P`
import numpy as np
from recogniser import load, fit, predict

train, val, (X, y) = load()
guess = predict(fit(train, val), X)
matrix = np.zeros((10, 10), dtype=int)
np.add.at(matrix, (y, guess), 1)

print("  " + "".join(f"{d:>3}" for d in range(10)))
for d, row in enumerate(matrix):
    print(f"{d}:" + "".join(f"{n or '.':>3}" for n in row))`, "", DF),
      { ul: [
        "The diagonal is right answers, out of 10 in each row. Everything off it is a miss.",
        "`np.add.at(matrix, (y, guess), 1)` adds 1 to a cell for each image, even when a cell comes up twice.",
        "Read along a row: where do the 3s go? Read down a column: what does it wrongly call a 2?"
      ] },
      run("misses", "look at them: the truth, then the net's two best guesses", P`
import numpy as np
from net import softmax
from recogniser import load, fit, picture

train, val, (X, y) = load()
net = fit(train, val)
chance = softmax(net.forward(X))
guess = chance.argmax(axis=1)
wrong = np.flatnonzero(guess != y)
print(len(wrong), "misses")
for i in wrong[:2]:
    first, second = np.argsort(-chance[i])[:2]
    print(f"a {y[i]}, taken for {first} ({chance[i, first]:.1f})"
          f" or {second} ({chance[i, second]:.1f})")
    picture(X[i])
sure = chance.max(axis=1)
print(f"sureness: right {sure[guess == y].mean():.2f},"
      f" wrong {sure[guess != y].mean():.2f}")`, "", DF),
      { ul: [
        "Some misses would puzzle a person too. Others show a gap in the training images.",
        "It is less sure when it is wrong. A real program could hand the doubtful ones to a person."
      ] },
      { h: "One pixel to the side" },
      run("shift", "the same images, moved, before and after a fix", P`
import numpy as np
from recogniser import load, fit, predict


def move(X, right):
    images = np.pad(X.reshape(-1, 8, 8), ((0, 0), (0, 0), (1, 1)))
    return images[:, :, 1 - right:9 - right].reshape(-1, 64)


(X, y), val, (X_test, y_test) = load()
more = np.vstack([move(X, d) for d in (-1, 0, 1)])
nets = {"as given": fit((X, y), val),
        "with moved copies": fit((more, np.tile(y, 3)), val)}
for name, net in nets.items():
    print(f"{name:<18}", *[f"{(predict(net, move(X_test, d)) == y_test).mean():.2f}"
                           for d in (-1, 0, 1)])`, "", DF),
      { ul: [
        "The columns are the test images moved left, as they are, and moved right.",
        "The first net saw only centred digits, so one pixel ruins it. The test score never showed that.",
        "Training on moved copies repairs it. This is **augmentation**: changes that do not change the answer. Do not use one that does: a 6 turned upside down is a 9.",
        "This used the test images a second time, to show a weakness. To **choose** between the two nets, use the validation images."
      ] },
      { h: "Draw your own" },
      run("draw", "change the picture and run it again", P`
import numpy as np
from net import softmax
from recogniser import load, fit

drawing = """
..#####.
......#.
.....#..
....#...
.#####..
...#....
..#.....
..#.....
"""
x = np.array([[float(ch == "#") for ch in "".join(drawing.split())]])
train, val, _ = load()
chance = softmax(fit(train, val).forward(x))[0]
print("I read a", chance.argmax())`, "", DF),
      { h: "All of the data, in PyTorch" },
      { ul: [ "On your own computer: `uv add torch scikit-learn`. A dense net, then a CNN, each trained three times from different starting weights." ] },
      { code: { lang: "python", cap: "two models, two ways to split", src: P`
import copy

import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn

digits = load_digits()
X = torch.tensor(digits.images / 16, dtype=torch.float32)[:, None]
y = torch.tensor(digits.target)


def dense():
    return nn.Sequential(nn.Flatten(), nn.Linear(64, 64), nn.ReLU(),
                         nn.Linear(64, 10))


def cnn():
    return nn.Sequential(
        nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Flatten(), nn.Linear(32 * 2 * 2, 10))


def fit(model, train, val, epochs=60):
    loss_fn = nn.CrossEntropyLoss()
    optimiser = torch.optim.Adam(model.parameters(), lr=0.003)
    best = float("inf")
    for epoch in range(epochs):
        model.train()
        for rows in train[torch.randperm(len(train))].split(32):
            loss = loss_fn(model(X[rows]), y[rows])
            optimiser.zero_grad()
            loss.backward()
            optimiser.step()
        model.eval()
        with torch.no_grad():
            loss = loss_fn(model(X[val]), y[val]).item()
        if loss < best:
            best, state = loss, copy.deepcopy(model.state_dict())
    model.load_state_dict(state)


def accuracy(model, rows):
    with torch.no_grad():
        return (model(X[rows]).argmax(1) == y[rows]).float().mean().item()


print(tuple(X.shape))
in_order = torch.arange(len(X))
mixed = torch.tensor(np.random.default_rng(0).permutation(len(X)))
for title, order in [("in file order", in_order), ("mixed up", mixed)]:
    train, val, test = order[:1000], order[1000:1200], order[1200:]
    for build in (dense, cnn):
        scores = []
        for seed in range(3):
            torch.manual_seed(seed)
            model = build()
            fit(model, train, val)
            scores.append(accuracy(model, test))
        print(f"{title:<14}{build.__name__:<6}",
              *[f"{s:.3f}" for s in scores])` } },
      sh("output", "(1797, 1, 8, 8)\nin file order dense  0.925 0.933 0.928\nin file order cnn    0.955 0.950 0.945\nmixed up      dense  0.975 0.975 0.973\nmixed up      cnn    0.987 0.985 0.985"),
      { ul: [
        "Each score is on 597 test images. The CNN beats the dense net every time, in both halves.",
        "The dense net has 4,810 weights and the CNN 6,090. It is not winning by being much bigger."
      ] },
      page("Under the hood"),
      { ul: [
        "Look at the two halves of that output. The same model, trained on as many images, scores several points **higher** when the rows are mixed up first. Why?",
        "The images come from 13 people. The file is not mixed, so images near each other may well be by the same hand.",
        "Mixed up, nearly every person would have some digits in training and some in the test. The net has then met that handwriting before. That is **leakage** (PB2.1).",
        "The file does not say who wrote what, and the two halves test on different images, so this is the likely reason, not a proven one. The lower score is the safer promise for a **new** person's writing."
      ] },
      run("writers", "made-up writers, each with a style, split both ways", P`
import numpy as np

rng = np.random.default_rng(0)
shapes = rng.normal(0, 1, (10, 20))         # one pattern a digit
styles = rng.normal(0, 2, (12, 20))         # one habit a writer
writer = np.repeat(np.arange(12), 30)
digit = np.tile(np.arange(10), 36)
X = shapes[digit] + styles[writer] + rng.normal(0, 0.7, (360, 20))


def score(test):
    train = ~test
    d = ((X[test][:, None] - X[train]) ** 2).sum(axis=2)
    return (digit[train][d.argmin(axis=1)] == digit[test]).mean()


print(f"rows at random: {score(rng.random(360) < 0.25):.2f}")
print(f"new writers:    {score(writer >= 9):.2f}")`),
      { ul: [ "When you know the source of each row, split by the source. In scikit-learn: `GroupShuffleSplit` or `GroupKFold`." ] },
      page("Pitfalls"),
      { h: "return outside the function — SyntaxError" },
      run("pit-return", "one line lost its indent", P`
def accuracy(guess, y):
    right = sum(g == t for g, t in zip(guess, y))
return right / len(y)`),
      { h: "Reading a level as a number — ValueError" },
      run("pit-level", "f is not a digit", P`
line = "00fg"
print([int(ch) for ch in line])`),
      { ul: [ "Use `LEVELS.index(ch)`. (`int(ch, 17)` works too: these are base-17 digits.)" ] },
      { h: "Showing a batch as one picture — ValueError" },
      run("pit-reshape", "100 images are not 8 × 8", P`
import numpy as np

batch = np.zeros((100, 64))
print(batch[0].reshape(8, 8).shape)
print(batch.reshape(8, 8).shape)`),
      { h: "Forgetting to scale" },
      run("pit-scale", "ink from 0 to 16, with the same learning rate", P`
from recogniser import load, fit, predict

(X, y), (X_val, y_val), _ = load()
net = fit((X * 16, y), (X_val * 16, y_val))
print("not scaled", (predict(net, X_val * 16) == y_val).mean())
net = fit((X, y), (X_val, y_val))
print("scaled    ", (predict(net, X_val) == y_val).mean())`, "", DF),
      { ul: [ "Inputs 16 times as big make steps that overshoot at once. No better than a guess, and no error message." ] },
      { h: "One number that hides a class" },
      run("pit-class", "accuracy looks fine; one digit is never found", P`
import numpy as np

y = np.repeat(np.arange(10), 20)
guess = np.where(y == 8, 3, y)
print("accuracy", (guess == y).mean())
print("share of 8s found", (guess[y == 8] == 8).mean())`),
      page("Connections"),
      { ul: [
        "**Back:** PB2.1 — leakage. PB2.3 — the matrix and the margin. PB2.6 — the loop. PB2.7 — the CNN.",
        "**Computer Science:** an image as an array of pixels, and each pixel's depth: 17 levels need 5 bits.",
        "**Maths:** the margin comes from the binomial distribution, using its normal approximation.",
        "**Next:** PB2.9 does the same for text."
      ] },
      page("Good practice"),
      { ul: [
        "Write the report as you go. State the source, the split, the baseline, the score, the margin and what was not tested.",
        "Train from a few seeds, and give all the scores, not the best.",
        "Test the ways the real thing will differ: moved, thicker, from another person.",
        "Try the simple model first. Sometimes it is enough."
      ] },
      page("Practise"),
      { ul: [ "**Tasks**, building the project in order: *Show a digit*, *Train the recogniser*, *Where it goes wrong* and *Keep a writer together*." ] },
      page("Quick reference"),
      { table: { head: ["Step", "Code"], rows: [
        ["load (scikit-learn)", "`load_digits().images`, `.target`"],
        ["scale", "`X / 16`"],
        ["for a dense net", "`X.reshape(len(X), -1)`"],
        ["for a CNN", "`X[:, None]`, giving (n, 1, 8, 8)"],
        ["confusion matrix", "`np.add.at(m, (y, guess), 1)`"],
        ["found, for each digit", "`m.diagonal() / m.sum(axis=1)`"],
        ["the misses", "`np.flatnonzero(guess != y)`"],
        ["margin", "`1.96 * sqrt(p * (1 - p) / n)`"],
        ["split by person", "`GroupShuffleSplit`, `GroupKFold`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np

y = np.array([3, 3, 8, 8, 8])
guess = np.array([3, 8, 8, 8, 3])
m = np.zeros((10, 10), dtype=int)
np.add.at(m, (y, guess), 1)
print(m[3, 8], m[8, 8], m[:, 3].sum())`, why: "One 3 was called 8, two 8s were right, and 3 was the answer twice.", concepts: ["ml-misses"] },
        { id: "p2", src: P`
LEVELS = "0123456789abcdefg"
print([LEVELS.index(ch) / 16 for ch in "08cg"])`, why: "The levels are 0, 8, 12 and 16, and dividing by 16 puts them between 0 and 1.", concepts: ["ml-image"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the test part is every row by writers C and D, and nobody is on both sides.", src: "import numpy as np\n\nwriter = np.array([\"A\", \"C\", \"B\", \"D\", \"A\", \"C\"])\ntest = np.@@(writer, [\"C\", \"D\"])\nprint(np.flatnonzero(test), np.flatnonzero(~test))", out: "[1 3 5] [0 2 4]", answer: "isin", concepts: ["ml-group"] } ],
      bug: [ { id: "b1", q: "Row 1 of the matrix should show two 1s taken for 7.", src: "import numpy as np\n\ny = np.array([1, 1, 7])\nguess = np.array([7, 7, 7])\nm = np.zeros((10, 10), dtype=int)\nm[y, guess] += 1\nprint(m[1, 7], m[7, 7])", out: "2 1", fixedText: "prints 2 1", why: "+= with repeated places counts each only once. Use np.add.at(m, (y, guess), 1).", concepts: ["ml-misses"] } ]
    },
    flashcards: [
      ["Put these in order: train, split, test, baseline, look.", "Look, split, baseline, train, test."],
      ["In a confusion matrix with the truth in rows, what is a column?", "Everything the model called that class, right or wrong."],
      ["Why divide pixel values by their maximum?", "Large inputs make large gradients, and the steps overshoot."],
      ["What is augmentation?", "Training on changed copies whose answer is the same, such as an image moved by a pixel."],
      ["Several rows come from each person. How do you split?", "By person: all of one person's rows go on one side."],
      ["What belongs in an honest result?", "The score, the baseline, how many test rows, the margin, and what was not tested."],
      ["How wide is the margin for 90% on 100 images?", "About 6 points either way."]
    ],
    quiz: [
      { q: "A net scores 0.90 and the baseline 0.87, on 100 test images. What can you say?", opts: ["The net is 3 points better, for certain", "The baseline is useless", "The test set is broken", "It may be better; test on more"], ans: 3, why: "Each score has a margin of 6 or 7 points, so a gap of 3 could be chance." },
      { q: "A recogniser scores well in testing but badly on a new phone's photos. What is the likeliest cause?", opts: ["The test images were too narrow a sample", "Too many classes", "The confusion matrix was read the wrong way round", "It needs a softmax"], ans: 0, why: "A test set measures only what it contains." },
      { q: "Which change would be a bad augmentation for digits?", opts: ["Move it by one pixel", "Make it slightly thicker", "Turn it upside down", "Add a little noise"], ans: 2, why: "An upside-down 6 is a 9: the answer changes." },
      { q: "In the matrix, row 5 has a 4 in column 6. What does it mean?", opts: ["Four 6s were called 5", "Four 5s were called 6", "Four 5s were right", "Six 4s were missed"], ans: 1, why: "Rows are the truth and columns the answers." }
    ]
  });

  K.add({ tasks: {
    "PB2.8-show": { lesson: "PB2.8", title: "Show a digit", tier: "warm-up", minutes: 12, concepts: ["ml-image"], requires: ["py-str"],
      statement: ["Step 1 of the project: read the data's own format and look at it.", "Each input line is a label, a space, then 64 characters: the pixels, row by row. `0` to `9` are 0 to 9, and `a` to `g` are 10 to 16.", { ul: [
        "Print the label, then the share of ink, to two decimals: the mean pixel divided by 16.",
        "Then print the 8 rows. A pixel is `.` when it is 0, `+` from 1 to 8, and `#` above 8."
      ] }],
      starter: "import sys\n\nLEVELS = \"0123456789abcdefg\"\n",
      examples: [{ stdin: "0 007cd20000ed8d0003g10b2004e005800580058004g02e7002gaef10006ee400", out: "0 0.30\n..+##+..\n..##+#..\n.+#+.#+.\n.+#..++.\n.++..++.\n.+#.+#+.\n.+####+.\n..+##+.." }],
      hidden: [{ stdin: "1 000c7000000ef000000eg100000fg200000dg100000eg100000eg1000006g200\n4 0003f400004gc00000cf343007g53f800dgdfg200cgggd000045g8000001g400", out: "1 0.22\n...#+...\n...##...\n...##+..\n...##+..\n...##+..\n...##+..\n...##+..\n...+#+..\n4 0.34\n...+#+..\n..+##...\n..##+++.\n.+#++#+.\n.#####+.\n.#####..\n..++#+..\n...+#+.." }, { stdin: "8 gggggggg0000000088888888999999991111111100000000gggggggg00000000", out: "8 0.39\n########\n........\n++++++++\n########\n++++++++\n........\n########\n........" }],
      hints: ["LEVELS.index(ch) turns a character into its number.", "sum(levels) / 64 / 16 is the share of ink.", "Row r is levels[r * 8:r * 8 + 8]."],
      answer: P`
import sys

LEVELS = "0123456789abcdefg"

for line in sys.stdin.read().split("\n"):
    if not line.strip():
        continue
    label, pixels = line.split()
    levels = [LEVELS.index(ch) for ch in pixels]
    print(label, f"{sum(levels) / 64 / 16:.2f}")
    for r in range(8):
        row = levels[r * 8:r * 8 + 8]
        print("".join("." if v == 0 else "+" if v <= 8 else "#" for v in row))` },
    "PB2.8-train": { lesson: "PB2.8", title: "Train the recogniser", tier: "core", minutes: 40, concepts: ["ml-image", "ml-batch", "ml-loop"], requires: ["np-array", "py-def"],
      statement: ["Steps 2 to 4: train your own network, then read some digits with it.", "Beside your program are `digits.txt` (320 lines, as in *Show a digit*) and `net.py`, with `Net(inputs, hidden, classes, seed)`, its `forward` and `backward`, and `cross_entropy`. Write the loading and the training loop yourself.", { ul: [
        "Lines 1–180 are for training, 181–220 for validation, and the rest for testing.",
        "Divide every pixel by 16, in the file and in the input.",
        "Each input line is 64 characters: a picture that is not in the file. Print the digit you read in each, separated by spaces."
      ] }, "The pictures are clear ones. Networks of 12 to 128 hidden units, trained for 60 epochs in batches of 20 with rates from 0.05 to 0.5, all read them correctly when this task was made. If yours does not, look at its validation accuracy: it should be about 0.9 or more."],
      fs: { "digits.txt": DIGITS, "net.py": NET },
      starter: "import sys\n\nimport numpy as np\nfrom net import Net, cross_entropy\n\nLEVELS = \"0123456789abcdefg\"\nrng = np.random.default_rng(0)\n",
      examples: [{ stdin: "007cd20000ed8d0003g10b2004e005800580058004g02e7002gaef10006ee400\n0003f400004gc00000cf343007g53f800dgdfg200cgggd000045g8000001g400\n00cgggf0003428f000024bb0006fggc00056f720000ad000004g200000eb0000", out: "0 4 7" }],
      hidden: [
        { stdin: "000c7000000ef000000eg100000fg200000dg100000eg100000eg1000006g200\n03fg80000edag2000532g2000003g2000009c000001g8020008gegf002ggfc90\n00agga1004gbbg300191af100005ga0000007fa0000007g002c74ef100bggf40\n08gcfg700dge64100ca0000003ga0000006f90000004g2000146g50007gga000", out: "1 2 3 5" },
        { stdin: "002da00000ad000000g6000003g8200007gggb0004g24b9001db8cc0001cge40\n000ag700002f4e20000d8g00000age10008gg70001f68c0001d5c900001bf600\n01egf40004g9bf3006g18g2002eafg60003b8f5000001g500033bf1000dge400\n005cgg7000a94bc000000d70002afgd000edga100034g200000d9000006d0000\n000d9000004f300000b9640005g3d8100eg9gg900cgggb30004ce000000ca000", out: "6 8 9 7 4" }
      ],
      rules: [uses(/\.backward\s*\(/, "Train the network: call backward in your loop."), uses(/16/, "Scale the pixels from 0–16 to 0–1.", "scale")],
      hints: ["Read each line into LEVELS.index(ch) numbers, make an array and divide by 16. Do the same to the input pictures.", "For each of 60 epochs: shuffle, take 20 rows at a time, forward, backward, then net.params[name] -= 0.3 * grads[name].", "net.forward(X).argmax(axis=1) gives the digits. Keeping the epoch with the best validation loss is good practice, but the pictures can be read without it."],
      answer: P`
import sys

import numpy as np
from net import Net, cross_entropy

LEVELS = "0123456789abcdefg"
rng = np.random.default_rng(0)


def pixels(text):
    return [LEVELS.index(ch) for ch in text]


with open("digits.txt", encoding="utf-8") as f:
    lines = [line.split() for line in f]
X = np.array([pixels(p) for _, p in lines]) / 16
y = np.array([int(label) for label, _ in lines])

net = Net(64, 32, 10, seed=0)
best = float("inf")
for epoch in range(60):
    order = rng.permutation(180)
    for start in range(0, 180, 20):
        rows = order[start:start + 20]
        grads = net.backward(net.forward(X[rows]), y[rows])
        for name in grads:
            net.params[name] -= 0.3 * grads[name]
    loss = cross_entropy(net.forward(X[180:220]), y[180:220])
    if loss < best:
        best = loss
        kept = {k: v.copy() for k, v in net.params.items()}
net.params = kept

new = np.array([pixels(line) for line in sys.stdin.read().split()]) / 16
print(*net.forward(new).argmax(axis=1))` },
    "PB2.8-wrong": { lesson: "PB2.8", title: "Where it goes wrong", tier: "core", minutes: 25, concepts: ["ml-misses"], requires: ["np-array"],
      statement: ["Step 6. The first line holds the true digits and the second the net's answers, separated by spaces.", { ul: [
        "Print the accuracy to two decimals.",
        "For each digit that appears in the truth, in order, print the digit, how many were found, and how many there were, as `3 7/9`.",
        "Then print the commonest mix-up as `3 as 8: 2 times`. On a tie, take the smaller true digit, then the smaller answer. With no mistakes, print `no mistakes`."
      ] }],
      starter: "import numpy as np\n\ny = np.array(input().split(), dtype=int)\nguess = np.array(input().split(), dtype=int)\n",
      examples: [{ stdin: "3 3 3 3 8 8 1\n3 8 8 2 8 3 1", out: "0.43\n1 1/1\n3 1/4\n8 1/2\n3 as 8: 2 times" }],
      hidden: [{ stdin: "0 5 9\n0 5 9", out: "1.00\n0 1/1\n5 1/1\n9 1/1\nno mistakes" }, { stdin: "7 7 1 1 4 4\n1 1 7 7 4 9", out: "0.17\n1 0/2\n4 1/2\n7 0/2\n1 as 7: 2 times" }],
      hints: ["Fill a 10 × 10 array with np.add.at(matrix, (y, guess), 1).", "matrix[d, d] is how many were found and matrix[d].sum() how many there were.", "Set the diagonal to 0 with np.fill_diagonal. argmax then gives the first largest cell, and divmod(cell, 10) its row and column."],
      answer: P`
import numpy as np

y = np.array(input().split(), dtype=int)
guess = np.array(input().split(), dtype=int)

matrix = np.zeros((10, 10), dtype=int)
np.add.at(matrix, (y, guess), 1)
print(f"{(y == guess).mean():.2f}")
for d in range(10):
    if matrix[d].sum():
        print(d, f"{matrix[d, d]}/{matrix[d].sum()}")

np.fill_diagonal(matrix, 0)
if matrix.max():
    truth, answer = divmod(int(matrix.argmax()), 10)
    print(f"{truth} as {answer}: {matrix.max()} times")
else:
    print("no mistakes")` },
    "PB2.8-group": { lesson: "PB2.8", title: "Keep a writer together", tier: "core", minutes: 20, concepts: ["ml-group"], requires: ["py-str"],
      statement: ["You have collected digits yourself, and you know who wrote each.", "The first line is how many writers to hold back for the test. Each line after it is `writer digit`; the rows are numbered from 0.", { ul: [
        "Hold back the writers that come **last** in sorted order.",
        "Print `train` and its row numbers, then `test` and its row numbers.",
        "Print `test has no` and the digits from 0 to 9 that are not in the test part, or `test has every digit`."
      ] }],
      starter: "import sys\n\nlines = sys.stdin.read().split(\"\\n\")\nhold = int(lines[0])\n",
      examples: [{ stdin: "1\nw2 0\nw1 5\nw3 7\nw1 0\nw3 0", out: "train 0 1 3\ntest 2 4\ntest has no 1 2 3 4 5 6 8 9" }],
      hidden: [{ stdin: "2\nbo 0\nal 1\nbo 1\ncy 2\ncy 3\nbo 4\nbo 5\ncy 6\nal 6\ncy 7\ncy 8\ncy 9", out: "train 1 8\ntest 0 2 3 4 5 6 7 9 10 11\ntest has every digit" }, { stdin: "1\nz 3\ny 3\nz 4\nx 9", out: "train 1 3\ntest 0 2\ntest has no 0 1 2 5 6 7 8 9" }],
      hints: ["sorted(set(writers)) lists each writer once; the last hold of them go to the test.", "A row is a test row when its writer is held back.", "Build the set of digits in the test part, then list the digits in range(10) that are missing from it."],
      answer: P`
import sys

lines = sys.stdin.read().split("\n")
hold = int(lines[0])
rows = [line.split() for line in lines[1:] if line.strip()]
held = sorted({writer for writer, _ in rows})[-hold:]

train = [i for i, (writer, _) in enumerate(rows) if writer not in held]
test = [i for i, (writer, _) in enumerate(rows) if writer in held]
print("train", *train)
print("test", *test)

there = {int(rows[i][1]) for i in test}
missing = [d for d in range(10) if d not in there]
if missing:
    print("test has no", *missing)
else:
    print("test has every digit")` }
  } });

  K.add({ cards: {
    "pb28-levels": { lesson: "PB2.8", kind: "write", concepts: ["ml-image"], vary: function (r) {
      var L = "0123456789abcdefg", t = "";
      for (var i = 0; i < 8; i++) t += L[r(17)];
      function out(s) { return s.split("").map(function (c) { return (L.indexOf(c) / 16).toFixed(4); }).join(" "); }
      return { prompt: "One row of a digit's pixels: `0`–`9` are 0 to 9 and `a`–`g` are 10 to 16. Print each pixel divided by 16, to four decimals, separated by spaces.", starter: "LEVELS = \"0123456789abcdefg\"\n",
        cases: [{ stdin: t, out: out(t) }, { stdin: "048cg", out: "0.0000 0.2500 0.5000 0.7500 1.0000" }],
        answer: "LEVELS = \"0123456789abcdefg\"\nprint(*[f\"{LEVELS.index(ch) / 16:.4f}\" for ch in input()])" }; } },
    "pb28-matrix": { lesson: "PB2.8", kind: "predict", concepts: ["ml-misses"], vary: function (r) {
      var a = r(3), b = 1 + a + r(3), y = [a, a, a, b, b], g = y.map(function (t) { return r(2) ? t : (t === a ? b : a); });
      return { prompt: "What does this print?", src: "import numpy as np\n\ny = np.array([" + y.join(", ") + "])\nguess = np.array([" + g.join(", ") + "])\nm = np.zeros((10, 10), dtype=int)\nnp.add.at(m, (y, guess), 1)\nprint(m[" + a + ", " + a + "], m[" + a + ", " + b + "], m[" + b + ", " + a + "])", why: "The row is the truth and the column the answer: " + a + " right, " + a + " called " + b + ", then " + b + " called " + a + "." }; } },
    "pb28-group": { lesson: "PB2.8", kind: "write", concepts: ["ml-group"], vary: function (r) {
      var n = 6 + r(4), names = ["ann", "ben", "cat"], w = [];
      for (var i = 0; i < n; i++) w.push(i < 3 ? names[i] : names[r(3)]);
      var held = pick(r, names);
      function out(w, h) { var a = [], b = []; w.forEach(function (x, i) { (x === h ? b : a).push(i); }); return a.join(" ") + "\n" + b.join(" "); }
      return { prompt: "Line 1 says who wrote each row, line 2 which writer to hold back. Print the training row numbers, then on the next line the test row numbers, so that no writer is on both sides. Rows count from 0.", starter: "writers = input().split()\nheld = input()\n",
        cases: [{ stdin: w.join(" ") + "\n" + held, out: out(w, held) }, { stdin: "a b a c\na", out: "1 3\n0 2" }],
        answer: "writers = input().split()\nheld = input()\nprint(*[i for i, w in enumerate(writers) if w != held])\nprint(*[i for i, w in enumerate(writers) if w == held])" }; } }
  } });


  /* ================================================================
     PB2.9 Project: a text classifier
     ================================================================ */
  K.add({ concepts: {
    "ml-bag": { name: "Bag of words", lesson: "PB2.9", about: "messages as counts, over the training vocabulary" },
    "ml-bayes": { name: "Naive Bayes", lesson: "PB2.9", about: "how likely each word is in each class, in logs" },
    "ml-report": { name: "An honest report", lesson: "PB2.9", about: "baseline, margin, each class, and the limits" }
  } });

  /* made up for this lesson: 90 messages to an imaginary school office.
     Lines 1–60 train, 61–90 test, the same share of each label in both. */
  var MESSAGES = P`
tech I forgot my password and cannot open my homework
tech I was sent a strange email asking for my password
timetable what time does the library open on monday
lost I lost my locker key
timetable do we have games if it rains on tuesday
timetable is the maths lesson on friday cancelled
lost did anyone find a red scarf after assembly
timetable we had no teacher in period 5 today
timetable can I change from drama to art next term
tech the website says my account is locked
lost found one white earphone near the canteen
tech the library computer is stuck on the update screen
lost there is a purse on the bench outside
timetable is homework club still on after school today
lost is there a lost property box
tech the projector remote needs new batteries
tech the app closes as soon as I log in
timetable when does the lunch break start on wednesday
timetable can I move my music lesson to lunch
lost I lost my calculator in the maths room
lost my pencil case is missing since period 2
timetable which room is the english exam in
tech my email will not send files bigger than a photo
tech the wifi is very slow in the library today
timetable is there school on the first of may
tech the printer says it is out of paper but it is full
lost my glasses were on the desk and now they are gone
tech the screen in the common room is flickering
lost I found a set of keys by the gate
lost a small green notebook was found in room 8
tech can you install the drawing app on my laptop
tech the laptop battery only lasts ten minutes
tech the printer is printing everything in pink
tech the keyboard on computer 7 has two broken keys
tech the charger for the laptop trolley is broken
timetable is period 3 a free period this week
lost have you seen a grey hat with a white stripe
timetable is there a lesson after the assembly
timetable are lessons shorter on the last day of term
timetable how long is the maths exam on monday
lost my laptop charger is missing from my bag
tech the scanner sends blank pages to my email
tech please can someone reset my password
tech no sound from the speakers in the hall
lost a black umbrella was left in the library
tech my laptop will not turn on after the update
tech my files have not saved to the shared drive
timetable when are the mock exams
timetable who is teaching physics on thursday
tech the touch screen in room 4 is not working
timetable has the french lesson moved to another room
tech computer 3 in the art room will not start
tech the sound on the hall computer is too quiet
lost I left my blue coat in the hall
timetable is the computer science lesson in room 12 or 14
tech my account shows the wrong name
timetable which period is assembly tomorrow
timetable what room is chemistry in today
lost someone has picked up my jumper by mistake
lost I left my lunch box on the science block stairs
timetable what day does the new term start
timetable my history lesson clashes with music practice
tech wifi keeps dropping in the science block
lost a watch was handed in at lunch
lost has anyone handed in a silver water bottle
tech I get an error when I open the maths app
timetable I need a copy of my new timetable
tech the camera on the laptop is not working
timetable can I swap my art lesson to the morning
lost my bag was on the bus and now it is gone
tech I cannot open the homework file on my phone
tech I cannot log in to my account since this morning
tech how do I connect my phone to the wifi
lost I think I left my phone in the art room
tech is there a cable to connect my laptop to the projector
tech the internet is down in the whole maths block
tech the printer in the library is jammed again
lost my homework folder is not where I left it
timetable the room on my timetable does not match the door
tech the projector in room 12 shows a blue screen
lost I cannot find my bus pass
tech my password does not work on the laptops
timetable the bus is late so I will miss period 1
timetable what time does school finish before the holiday
timetable my friend and I have different lunch breaks
timetable my timetable shows two lessons at the same time
lost my football boots are not in the changing room
tech the mouse is missing from computer 9
lost I dropped a ring near the sports hall
timetable does the week start with timetable a or b`;
  var WORDS = P`
import re

import numpy as np

CLASSES = ["lost", "tech", "timetable"]


def tokens(text):
    return re.findall(r"[a-z']+", text.lower())


def load():
    """The first 60 messages to train on, the last 30 to test."""
    with open("messages.txt", encoding="utf-8") as f:
        rows = [line.strip().split(" ", 1) for line in f]
    texts = [text for _, text in rows]
    y = np.array([CLASSES.index(label) for label, _ in rows])
    return (texts[:60], y[:60]), (texts[60:], y[60:])


def vocabulary(texts):
    return sorted({word for text in texts for word in tokens(text)})


def bag(texts, vocab):
    """One row a message, one column a word, holding counts."""
    column = {word: i for i, word in enumerate(vocab)}
    X = np.zeros((len(texts), len(vocab)))
    for row, text in enumerate(texts):
        for word in tokens(text):
            if word in column:
                X[row, column[word]] += 1
    return X


class NaiveBayes:
    def __init__(self, extra=1.0):
        self.extra = extra

    def fit(self, X, y):
        k = len(CLASSES)
        self.prior_ = np.log([(y == c).mean() for c in range(k)])
        counts = np.array([X[y == c].sum(axis=0) for c in range(k)])
        counts = counts + self.extra
        self.words_ = np.log(counts / counts.sum(axis=1, keepdims=True))
        return self

    def scores(self, X):
        return self.prior_ + X @ self.words_.T

    def predict(self, X):
        return self.scores(X).argmax(axis=1)
`;
  var MF = { "messages.txt": MESSAGES, "words.py": WORDS };


  K.lesson("PB2.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A school office gets messages all day. Some need a technician, some are about the timetable, some are about lost things.",
        "The goal: read a message and say which of the three it is, so that it goes to the right person.",
        "A model needs numbers, and a message is not numbers. The new part of this project is turning **words into columns**.",
        "The 90 messages here were **made up** for this lesson. Remember that when you read the score."
      ] },
      page("Core idea"),
      { ul: [
        "A **bag of words** counts how often each word comes up and forgets the order.",
        "The words you count are the **vocabulary**: one column a word, one row a message.",
        "From there it is a table like any other."
      ] },
      run("bag", "two messages become two rows", P`
import re


def tokens(text):
    return re.findall(r"[a-z']+", text.lower())


train = ["I lost my key", "My key is on my desk"]
vocab = sorted({w for text in train for w in tokens(text)})
print(vocab)
for text in train + ["Lost: my UMBRELLA!"]:
    words = tokens(text)
    print([words.count(v) for v in vocab])`),
      { ul: [
        "A **token** is one piece of text; here, a word in lower case with no punctuation.",
        "`umbrella` was never seen in training, so it has no column and is ignored. That is the honest behaviour: on the day of training, you could not have known it."
      ] },
      run("look", "the data: how many, and a few of them", P`
import numpy as np
from words import load, CLASSES

(texts, y), (test_texts, y_test) = load()
print("train", dict(zip(CLASSES, np.bincount(y).tolist())))
print("test ", dict(zip(CLASSES, np.bincount(y_test).tolist())))
for text, label in list(zip(texts, y))[:4]:
    print(f"{CLASSES[label]:<10}{text}")`, "", MF),
      page("Rules"),
      { ul: [
        "Split first. Build the vocabulary from the **training** messages only.",
        "Clean every message the same way: one `tokens` function, used everywhere.",
        "The baseline is always guessing the commonest **training** label.",
        "Choose the settings by cross-validation on the training rows. Then test once.",
        "Report each class, not only the total. One class may be doing badly.",
        "Say where the data came from, and what the result does not show."
      ] },
      page("Variations"),
      { h: "Naive Bayes, the idea" },
      { ul: [
        "For each class, ask: if this message were `lost`, how likely are these words?",
        "Multiply the chance of the class by the chance of each word in it. The largest answer wins.",
        "It is called **naive** because it treats the words as independent. They are not, but it often works well anyway."
      ] },
      run("bayes", "four messages, by hand", P`
train = {"tech": ["my printer is broken", "reset my password"],
         "lost": ["i lost my coat", "found a coat"]}
vocab = sorted({w for ts in train.values() for t in ts for w in t.split()})
message = "my coat is broken"
print(len(vocab), "words in the vocabulary")

for label, texts in train.items():
    words = " ".join(texts).split()
    score = 2 / 4                       # two of the four messages
    for w in message.split():
        chance = (words.count(w) + 1) / (len(words) + len(vocab))
        print(f"  {label} {w:<7}{words.count(w)} + 1 of {len(words)}"
              f" + {len(vocab)} = {chance:.3f}")
        score *= chance
    print(f"{label}: {score:.7f}")`),
      { ul: [
        "`broken` never came up under `lost`. Without the **+ 1**, its chance would be 0, and one word would rule the class out for ever.",
        "Adding a little to every count is **smoothing**. The size of the vocabulary goes underneath, so the chances still add up to 1.",
        "It chose `tech`, although a coat is mentioned: `is` and `broken` outweighed it. Four messages are not much to go on."
      ] },
      { h: "Add logs instead of multiplying" },
      run("logs", "why every real version does", P`
import math

chance = 0.001
print(chance ** 120)
print(f"{120 * math.log(chance):.1f}")`),
      { ul: [ "A long message multiplies the answer down to 0.0, for every class. Logs turn the product into a sum, and the largest is still the largest." ] },
      { h: "The version we use" },
      { ul: [ "`words.py` sits beside the listings, with `tokens`, `load`, `vocabulary`, `bag` and this class. `messages.txt` holds the messages, a label first on each line." ] },
      { code: { lang: "python", cap: "Naive Bayes: counts in fit, one matrix product to score", src: WORDS.slice(WORDS.indexOf("class NaiveBayes")) } },
      { h: "Choose the smoothing" },
      run("choose", "5-fold cross-validation, the vocabulary built inside each fold", P`
import numpy as np
from words import load, vocabulary, bag, NaiveBayes

(texts, y), _ = load()
texts = np.array(texts)
fold = np.arange(60) % 5
for extra in [0.1, 1, 10]:
    scores = []
    for k in range(5):
        train = fold != k
        vocab = vocabulary(texts[train])
        model = NaiveBayes(extra).fit(bag(texts[train], vocab), y[train])
        guess = model.predict(bag(texts[~train], vocab))
        scores.append((guess == y[~train]).mean())
    print(f"extra {extra:<4} {np.mean(scores):.2f}"
          f"  folds {min(scores):.2f} to {max(scores):.2f}")`, "", MF),
      { ul: [
        "`_` in the first line is the test part, left alone.",
        "0.1 wins, so we use it. With so few words, adding 10 to every count drowns the real ones."
      ] },
      { h: "Test once" },
      run("test", "against the baseline, with a margin", P`
import numpy as np
from words import load, vocabulary, bag, NaiveBayes

(texts, y), (test_texts, y_test) = load()
vocab = vocabulary(texts)
model = NaiveBayes(0.1).fit(bag(texts, vocab), y)
guess = model.predict(bag(test_texts, vocab))

commonest = np.bincount(y).argmax()
p = (guess == y_test).mean()
margin = 1.96 * np.sqrt(p * (1 - p) / len(y_test))
print("words:", len(vocab))
print(f"baseline {(y_test == commonest).mean():.2f}")
print(f"model    {p:.2f} give or take {margin:.2f}")`, "", MF),
      { h: "Each class" },
      run("classes", "rows are the truth, columns the answer", P`
import numpy as np
from words import load, vocabulary, bag, NaiveBayes, CLASSES

(texts, y), (test_texts, y_test) = load()
vocab = vocabulary(texts)
model = NaiveBayes(0.1).fit(bag(texts, vocab), y)
guess = model.predict(bag(test_texts, vocab))

matrix = np.zeros((3, 3), dtype=int)
np.add.at(matrix, (y_test, guess), 1)
print(matrix)
for c, name in enumerate(CLASSES):
    right = matrix[c, c]
    print(f"{name:<10}precision {right / matrix[:, c].sum():.2f}"
          f"  recall {right / matrix[c].sum():.2f}")`, "", MF),
      { ul: [ "Four of the ten timetable messages went elsewhere. In this office, that is four people waiting for the wrong person." ] },
      { h: "Read the misses" },
      run("misses", "and the words it had never met", P`
from words import load, vocabulary, bag, tokens, NaiveBayes, CLASSES

(texts, y), (test_texts, y_test) = load()
vocab = vocabulary(texts)
model = NaiveBayes(0.1).fit(bag(texts, vocab), y)
guess = model.predict(bag(test_texts, vocab))

for text, truth, g in zip(test_texts, y_test, guess):
    if CLASSES[truth] == "timetable" and g != truth:
        new = [w for w in tokens(text) if w not in vocab]
        print(f"{CLASSES[g]}? {text}")
        print("   new:", " ".join(new))

every = [w for text in test_texts for w in tokens(text)]
new = sum(w not in vocab for w in every)
print(f"{new} of {len(every)} test words were new")`, "", MF),
      { ul: [
        "The word `timetable` itself never came up in the training messages. No setting repairs that. More messages would.",
        "Reading the misses told us more than the score did."
      ] },
      run("telling", "the words that point most strongly to each class", P`
import numpy as np
from words import load, vocabulary, bag, NaiveBayes, CLASSES

(texts, y), _ = load()
vocab = vocabulary(texts)
model = NaiveBayes(0.1).fit(bag(texts, vocab), y)
for c, name in enumerate(CLASSES):
    others = np.delete(model.words_, c, axis=0).max(axis=0)
    lead = np.round(model.words_[c] - others, 6)
    best = sorted(zip(-lead, vocab))[:6]
    print(f"{name:<10}", *[w for _, w in best])`, "", MF),
      { ul: [ "Most make sense. `not` for tech is honest too: \"not working\". Always look: a strange word here is often a leak, such as a signature that only one class has." ] },
      { h: "TF-IDF: common words count less" },
      run("tfidf", "how often here, times how rare elsewhere", P`
import numpy as np

vocab = ["coat", "my", "printer"]
counts = np.array([[1.0, 2, 0],         # one row a message
                   [0, 1, 1],
                   [0, 1, 0]])
n = len(counts)
idf = np.log(n / (counts > 0).sum(axis=0)) + 1
print(idf.round(2))
weighted = counts * idf
weighted /= np.linalg.norm(weighted, axis=1, keepdims=True)
print(weighted.round(2))`),
      { ul: [
        "**IDF** (inverse document frequency) is large for a word in few messages. `my` is in all three, so it gets the smallest, 1.",
        "Each row is then scaled to length 1, so a long message does not win by being long.",
        "The IDF numbers are learned, so they too come from the training messages only.",
        "scikit-learn adds 1 to both numbers inside the log, so its values differ slightly."
      ] },
      { h: "The same project in scikit-learn" },
      { code: { lang: "python", cap: "messages.txt beside it (your own computer)", src: P`
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import cross_val_score
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

with open("messages.txt", encoding="utf-8") as f:
    rows = [line.strip().split(" ", 1) for line in f]
labels = [label for label, _ in rows]
texts = [text for _, text in rows]
train, y_train = texts[:60], labels[:60]
test, y_test = texts[60:], labels[60:]

words = r"[a-z']+"
models = {
    "always the commonest": DummyClassifier(),
    "counts + naive Bayes": make_pipeline(
        CountVectorizer(token_pattern=words), MultinomialNB(alpha=0.1)),
    "TF-IDF + logistic": make_pipeline(
        TfidfVectorizer(token_pattern=words), LogisticRegression(alpha=0.1)),
}
best = None
for name, model in models.items():
    score = cross_val_score(model, train, y_train, cv=5).mean()
    print(f"{name:<22}{score:.2f}")
    if best is None or score > best[0]:
        best = (score, name, model)

score, name, model = best
print("chosen:", name)
print(classification_report(y_test, model.fit(train, y_train).predict(test)))` } },
      sh("output", "always the commonest  0.40\ncounts + naive Bayes  0.72\nTF-IDF + logistic     0.68\nchosen: counts + naive Bayes\n              precision    recall  f1-score   support\n\n        lost       0.60      0.75      0.67         8\n        tech       0.67      0.67      0.67        12\n   timetable       0.75      0.60      0.67        10\n\n    accuracy                           0.67        30\n   macro avg       0.67      0.67      0.67        30\nweighted avg       0.68      0.67      0.67        30"),
      { ul: [
        "The pipeline builds the vocabulary inside `fit`, so each fold gets its own. It cannot leak.",
        "The test scores for each class are the ones you worked out by hand. The cross-validation score differs a little because its folds are different.",
        "`alpha` on `LogisticRegression` is new in scikit-learn 1.10. Older code has `C`, which is 1 / alpha."
      ] },
      { h: "The results paragraph" },
      { p: "This is the part other people read. Everything in it was printed above:" },
      { ul: [
        "*Naive Bayes on word counts sorted 67% of 30 unseen messages correctly, give or take 17 points. Always answering \"tech\" gets 40%.*",
        "*It was weakest at finding timetable messages (recall 0.60). About a quarter of the words in the test messages had never been seen in training.*",
        "*The 90 messages were made up by one author, so this shows that the method works, not how well it would do in a real office. It should not send messages on by itself yet.*"
      ] },
      page("Under the hood"),
      { ul: [
        "Leakage in text is easy to miss, because building a vocabulary does not feel like training.",
        "Below, only the 40 \"most telling\" words are kept. They are chosen once with all 90 labels, and once with the training labels."
      ] },
      run("leak", "the same model; only the choice of words changes", P`
import numpy as np
from words import load, vocabulary, bag, NaiveBayes

(texts, y), (test_texts, y_test) = load()


def telling(texts, y, n=40):
    vocab = vocabulary(texts)
    there = bag(texts, vocab) > 0
    share = np.array([there[y == c].mean(axis=0) for c in range(3)])
    gap = np.round(share.max(axis=0) - share.min(axis=0), 6)
    return [vocab[i] for i in np.argsort(-gap, kind="stable")[:n]]


leaky = telling(texts + test_texts, np.concatenate([y, y_test]))
honest = telling(texts, y)
for name, vocab in [("leaky ", leaky), ("honest", honest)]:
    model = NaiveBayes(0.1).fit(bag(texts, vocab), y)
    guess = model.predict(bag(test_texts, vocab))
    print(name, f"{(guess == y_test).mean():.2f}")`, "", MF),
      { ul: [ "The leaky version had already seen which words matter in the test messages. Its extra points would vanish on the next message." ] },
      page("Pitfalls"),
      { h: "A quote inside the same quotes — SyntaxError" },
      run("pit-quote", "the text ends too early", P`
text = 'I can't log in'
print(text.split())`),
      { ul: [ "Use the other quotes: `\"I can't log in\"`." ] },
      { h: "A new word — KeyError" },
      run("pit-key", "the vocabulary does not hold every word", P`
column = {"key": 0, "lost": 1}
row = [0, 0]
for word in "lost umbrella".split():
    row[column[word]] += 1`),
      { ul: [ "Check `if word in column` first, as `bag` does." ] },
      { h: "Cleaning only one side" },
      run("pit-clean", "no error, and the words no longer match", P`
import re

vocab = {"lost", "my", "key"}
text = "LOST: my key!"
print([w for w in text.split() if w in vocab])
print([w for w in re.findall(r"[a-z']+", text.lower()) if w in vocab])`),
      { h: "The order is gone" },
      run("pit-order", "two different messages, one bag", P`
a = "the room is not free it is taken"
b = "the room is free it is not taken"
print(sorted(a.split()) == sorted(b.split()))
pairs = [list(zip(t.split(), t.split()[1:])) for t in (a, b)]
print(("not", "free") in pairs[0], ("not", "free") in pairs[1])`),
      { ul: [ "Pairs of words, or **bigrams**, bring some order back: `ngram_range=(1, 2)` in scikit-learn. They also bring many more columns." ] },
      { h: "A zero wipes out a class" },
      run("pit-zero", "no smoothing", P`
import numpy as np

counts = np.array([[3.0, 0.0], [1.0, 4.0]])
with np.errstate(divide="ignore"):
    print(np.log(counts / counts.sum(axis=1, keepdims=True)).round(2))
more = counts + 1
print(np.log(more / more.sum(axis=1, keepdims=True)).round(2))`),
      page("Connections"),
      { ul: [
        "**Back:** PB2.1 — leakage. PB2.3 — precision and recall. PB2.4 — cross-validation.",
        "**Maths:** Bayes' theorem and independent events. Naive Bayes is conditional probability from A-level Statistics, with many words.",
        "**Computer Science:** the vocabulary is a hash table from a word to its column.",
        "**Next:** PB3.1 cuts text into better pieces than words, and PB3.2 puts words with like meanings close together."
      ] },
      page("Good practice"),
      { ul: [
        "Read fifty messages yourself before writing any code.",
        "Keep the simple model as the one to beat, even if you go on to a larger one.",
        "Real messages hold names and private matters. Ask before collecting them, keep as little as you can, and never paste them into a public tool.",
        "When a wrong answer matters, let the program suggest and a person decide."
      ] },
      page("Practise"),
      { ul: [ "**Tasks**, building the project in order: *Count the words*, *Naive Bayes by hand* and *An honest report*." ] },
      page("Quick reference"),
      { table: { head: ["Job", "By hand", "scikit-learn"], rows: [
        ["words", "`re.findall(r\"[a-z']+\", text.lower())`", "`token_pattern`"],
        ["counts", "`bag(texts, vocab)`", "`CountVectorizer()`"],
        ["rare words count more", "`np.log(n / df) + 1`", "`TfidfVectorizer()`"],
        ["smoothed chance", "`(count + a) / (total + a * len(vocab))`", "`MultinomialNB(alpha=a)`"],
        ["score a class", "`log prior + sum of log chances`", "`model.predict(texts)`"],
        ["baseline", "commonest training label", "`DummyClassifier()`"],
        ["each class", "`m[c, c] / m[:, c].sum()`, `m[c, c] / m[c].sum()`", "`classification_report(y, guess)`"],
        ["no leaks", "vocabulary from training rows", "`make_pipeline(vectoriser, model)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
vocab = ["key", "lost", "my"]
words = "my dog lost my lead".split()
print([words.count(v) for v in vocab])`, why: "No key, one lost, two my. dog and lead have no column.", concepts: ["ml-bag"] },
        { id: "p2", src: P`
count, total, vocab = 0, 6, 10
print((count + 1) / (total + 1 * vocab))`, why: "A word never seen in the class still gets a small chance: 1 / 16.", concepts: ["ml-bayes"] },
        { id: "p3", src: P`
train = ["ham", "ham", "spam", "ham"]
test = ["spam", "ham", "spam", "spam"]
guess = max(sorted(set(train)), key=train.count)
print(guess, sum(t == guess for t in test) / len(test))`, why: "The baseline takes the commonest training label, ham, and is right on one test row in four.", concepts: ["ml-report"] }
      ],
      fill: [ { id: "f1", q: "Fill the gap so the vocabulary does not leak.", src: "train = [\"lost key\", \"my key\"]\ntest = [\"lost hat\"]\nvocab = sorted({w for text in @@ for w in text.split()})\nprint(vocab)", out: "['key', 'lost', 'my']", answer: "train", concepts: ["ml-bag"] } ],
      bug: [ { id: "b1", q: "Smoothed chances over the whole vocabulary should add up to 1.0.", src: "counts = [2, 1, 0, 1]\nchances = [(c + 1) / (sum(counts) + 1) for c in counts]\nprint(sum(chances))", out: "1.0", fixedText: "prints 1.0", why: "One was added to each of the four counts, so add len(counts) underneath, not 1.", concepts: ["ml-bayes"] } ]
    },
    flashcards: [
      ["What does a bag of words keep, and what does it lose?", "It keeps how often each word comes up and loses the order."],
      ["Which messages does the vocabulary come from?", "The training messages only."],
      ["Why add a little to every count in naive Bayes?", "One unseen word would otherwise make the whole class impossible."],
      ["Why add logs instead of multiplying chances?", "The product of many small numbers becomes 0.0."],
      ["What is naive about naive Bayes?", "It treats the words as independent of each other."],
      ["What does TF-IDF do to a word that is in every message?", "Gives it the smallest weight."],
      ["What goes in an honest results paragraph?", "The score, the baseline, the number of test rows, the margin, the weakest class, and the limits of the data."]
    ],
    quiz: [
      { q: "A test message contains a word that training never saw. What should the bag do?", opts: ["Add a column for it", "Leave the word out", "Refuse the message", "Rebuild the vocabulary with it"], ans: 1, why: "The columns were fixed in training, and the model has no weight for the new word." },
      { q: "Accuracy is 0.92 and the commonest class is 91% of the rows. What have you learned?", opts: ["The model is excellent", "The data is balanced", "Almost nothing yet", "It must be overfitted"], ans: 2, why: "Guessing the commonest class scores 0.91. Look at each class." },
      { q: "Where should the IDF values be worked out?", opts: ["From the training messages", "From all the messages together", "From the test messages", "From each message by itself"], ans: 0, why: "They are learned from data, like a mean or a vocabulary." },
      { q: "A spam filter must almost never hide a real message. What matters most for the spam class?", opts: ["Recall", "Accuracy", "The size of the vocabulary", "Precision"], ans: 3, why: "Precision asks: of the messages called spam, how many were?" }
    ]
  });

  K.add({ tasks: {
    "PB2.9-count": { lesson: "PB2.9", title: "Count the words", tier: "warm-up", minutes: 15, concepts: ["ml-bag"], requires: ["py-str"],
      statement: ["Turn messages into rows of counts. The input is training messages, one a line, then a blank line, then new messages.", { ul: [
        "A word is a run of letters `a` to `z` and apostrophes, after making the text lower case.",
        "The vocabulary is the sorted words of the **training** messages.",
        "Print the vocabulary on one line, separated by spaces.",
        "For each **new** message print its counts, in vocabulary order, then `new` and how many of its words were not in the vocabulary, counting repeats."
      ] }],
      starter: "import re\nimport sys\n\ntrain, new = sys.stdin.read().split(\"\\n\\n\")\n",
      examples: [{ stdin: "I lost my key\nMy key is on my desk\n\nLost: my UMBRELLA!\nis my key on my chair?", out: "desk i is key lost my on\n0 0 0 0 1 1 0 new 1\n0 0 1 1 0 2 1 new 1" }],
      hidden: [{ stdin: "can't log in\nLOG IN, please\n\nI can't, can I?", out: "can't in log please\n1 0 0 0 new 3" }, { stdin: "a b a\n\nb b b a c1c", out: "a b\n1 3 new 2" }],
      hints: ["re.findall(r\"[a-z']+\", text.lower()) gives the words.", "sorted({...}) over the words of the training lines only is the vocabulary.", "words.count(v) for each v in the vocabulary; the new ones are sum(w not in vocab for w in words)."],
      answer: P`
import re
import sys


def tokens(text):
    return re.findall(r"[a-z']+", text.lower())


train, new = sys.stdin.read().split("\n\n")
vocab = sorted({w for line in train.split("\n") for w in tokens(line)})
print(*vocab)
for line in new.strip().split("\n"):
    words = tokens(line)
    counts = [words.count(v) for v in vocab]
    print(*counts, "new", sum(w not in vocab for w in words))` },
    "PB2.9-bayes": { lesson: "PB2.9", title: "Naive Bayes by hand", tier: "core", minutes: 35, concepts: ["ml-bayes", "ml-bag"], requires: ["py-def"],
      statement: ["Train naive Bayes and sort new messages. The input is training lines, `label` then the message in lower case, then a blank line, then new messages. Words are separated by spaces.", { ul: [
        "A class's prior is its share of the training messages.",
        "The chance of a word in a class is `(count + 1) / (words in the class + size of the vocabulary)`. The vocabulary is every word in the training messages.",
        "Ignore words that are not in the vocabulary. Add logs; some messages are long.",
        "Labels in a tie: the first in sorted order wins."
      ] }, "For each new message print the label and the model's probability for it, to two decimals. The probabilities of the labels are their scores, taken out of the logs and divided by their sum."],
      starter: "import math\nimport sys\n\ntrain, new = sys.stdin.read().split(\"\\n\\n\")\n",
      examples: [{ stdin: "tech my printer is broken\ntech reset my password\nlost i lost my coat\nlost found a coat\n\nmy coat is broken\nfound my umbrella", out: "tech 0.67\nlost 0.57" }],
      hidden: [
        { stdin: "a x x y\nb y z\na x\n\nz\nx y\nq q", out: "b 0.58\na 0.80\na 0.67" },
        { stdin: "no the bus is late the bus the bus\nyes we won the match\nyes we won again\n\n" + new Array(151).join("the bus is late ") + "\n" + new Array(151).join("won ") + "again", out: "no 1.00\nyes 1.00" }
      ],
      hints: ["Keep, for each label, the list of all its words; count from that.", "score = log(prior) + the sum of log((words.count(w) + 1) / (len(words) + len(vocab))) over the known words.", "Take the largest score away from every score before math.exp, so nothing underflows; then divide by the sum."],
      answer: P`
import math
import sys

train, new = sys.stdin.read().split("\n\n")
rows = [line.split() for line in train.split("\n")]
labels = sorted({row[0] for row in rows})
vocab = {w for row in rows for w in row[1:]}
words = {c: [w for row in rows if row[0] == c for w in row[1:]]
         for c in labels}
prior = {c: sum(row[0] == c for row in rows) / len(rows) for c in labels}


def score(c, message):
    total = math.log(prior[c])
    for w in message:
        if w in vocab:
            chance = (words[c].count(w) + 1) / (len(words[c]) + len(vocab))
            total += math.log(chance)
    return total


for line in new.strip().split("\n"):
    scores = [score(c, line.split()) for c in labels]
    top = max(scores)
    shares = [math.exp(s - top) for s in scores]
    print(labels[scores.index(top)], f"{1 / sum(shares):.2f}")` },
    "PB2.9-report": { lesson: "PB2.9", title: "An honest report", tier: "core", minutes: 25, concepts: ["ml-report"], requires: ["py-fstring"],
      statement: ["The first line is the training labels, the second the true test labels, and the third the model's answers.", { ul: [
        "`baseline`: guess the commonest **training** label (first in sorted order on a tie). Print its test accuracy.",
        "`model`: the accuracy, then `+-` and the margin `1.96 * sqrt(p * (1 - p) / n)`.",
        "For each label in the truth, sorted: its precision, its recall and how many there were. If the model never gave that label, its precision is `none`.",
        "A verdict: `better than the baseline` if the model's accuracy **minus the margin** is above the baseline; otherwise `not shown to be better`."
      ] }, "Print every number to two decimals, except the counts, laid out as in the example."],
      starter: "import math\n\ntrain = input().split()\ntruth = input().split()\nguess = input().split()\n",
      examples: [{ stdin: "a a b b a\na a b b\na b b b", out: "baseline 0.50\nmodel 0.75 +- 0.42\na 1.00 0.50 2\nb 0.67 1.00 2\nnot shown to be better" }],
      hidden: [{ stdin: "x x y z\nx y z y x y z y y y\nx y z y x y z y y x", out: "baseline 0.20\nmodel 0.90 +- 0.19\nx 0.67 1.00 2\ny 1.00 0.83 6\nz 1.00 1.00 2\nbetter than the baseline" }, { stdin: "p q\np p p q\np p p p", out: "baseline 0.75\nmodel 0.75 +- 0.42\np 0.75 1.00 3\nq none 0.00 1\nnot shown to be better" }],
      hints: ["max(sorted(set(train)), key=train.count) is the commonest label, and the first of a tie.", "precision: of the places where guess is the label, how many are right. recall: of the places where truth is the label, how many are right.", "Check that the label is in guess before dividing for the precision."],
      answer: P`
import math

train = input().split()
truth = input().split()
guess = input().split()
n = len(truth)

common = max(sorted(set(train)), key=train.count)
baseline = truth.count(common) / n
p = sum(t == g for t, g in zip(truth, guess)) / n
margin = 1.96 * math.sqrt(p * (1 - p) / n)
print(f"baseline {baseline:.2f}")
print(f"model {p:.2f} +- {margin:.2f}")
for label in sorted(set(truth)):
    right = sum(t == g == label for t, g in zip(truth, guess))
    called = guess.count(label)
    precision = f"{right / called:.2f}" if called else "none"
    print(label, precision, f"{right / truth.count(label):.2f}",
          truth.count(label))
if p - margin > baseline:
    print("better than the baseline")
else:
    print("not shown to be better")` }
  } });

  K.add({ cards: {
    "pb29-bag": { lesson: "PB2.9", kind: "write", concepts: ["ml-bag"], vary: function (r) {
      var pool = pick(r, [["bus", "late", "my", "room"], ["app", "key", "lost", "my"], ["bag", "new", "red", "the"]]);
      var train = [0, 1, 2, 3, 4].map(function () { return pool[r(4)]; }), test = [0, 1, 2, 3].map(function () { return pool[r(4)]; }).concat(["hat"]);
      function out(a, b) { var v = a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(); return v.join(" ") + "\n" + v.map(function (x) { return b.filter(function (y) { return y === x; }).length; }).join(" "); }
      return { prompt: "Line 1 is a training message, line 2 a new one, in lower case with spaces between words. Print the training vocabulary in sorted order, then the new message's count of each of those words.", starter: "train = input().split()\nnew = input().split()\n",
        cases: [{ stdin: train.join(" ") + "\n" + test.join(" "), out: out(train, test) }, { stdin: "my key my door\nmy my cat", out: "door key my\n0 0 2" }],
        answer: "train = input().split()\nnew = input().split()\nvocab = sorted(set(train))\nprint(*vocab)\nprint(*[new.count(w) for w in vocab])" }; } },
    "pb29-smooth": { lesson: "PB2.9", kind: "predict", concepts: ["ml-bayes"], vary: function (r) {
      var c = r(4), sum = pick(r, [16, 20, 32, 40]), v = 4 + r(6), t = sum - v;
      return { prompt: "The smoothed chance of a word in a class. What does this print?", src: "count, words_in_class, vocabulary = " + c + ", " + t + ", " + v + "\nprint(count + 1, words_in_class + vocabulary)\nprint((count + 1) / (words_in_class + vocabulary))", why: "One is added to every word's count, so the vocabulary's size is added underneath: " + (c + 1) + " / " + sum + "." }; } },
    "pb29-base": { lesson: "PB2.9", kind: "write", concepts: ["ml-report"], vary: function (r) {
      var L = pick(r, [["ham", "spam"], ["fault", "query"], ["no", "yes"]]), k = r(2), big = L[k], small = L[1 - k];
      var train = [big, small, big, big, small], test = [0, 1, 2, 3].map(function () { return L[r(2)]; });
      function acc(test, c) { return (test.filter(function (x) { return x === c; }).length / test.length).toFixed(2); }
      return { prompt: "Line 1 is the training labels, line 2 the test labels. Print the baseline: the commonest training label, then its accuracy on the test labels to two decimals. There is no tie.", starter: "train = input().split()\ntest = input().split()\n",
        cases: [{ stdin: train.join(" ") + "\n" + test.join(" "), out: big + " " + acc(test, big) }, { stdin: "a b b\na a b a", out: "b 0.25" }],
        answer: "train = input().split()\ntest = input().split()\nguess = max(set(train), key=train.count)\nprint(guess, f\"{test.count(guess) / len(test):.2f}\")" }; } }
  } });

})();

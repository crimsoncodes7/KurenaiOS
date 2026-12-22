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
      { q: "A NumPy array goes in with `from_numpy` and the layer complains about `Double`. Why?", opts: ["The array is too large", "The shape is wrong", "It has no gradient", "The array is `float64`"], ans: 3, why: "NumPy's default is float64. Call .float()." }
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

})();

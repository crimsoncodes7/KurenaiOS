/* Kurenai OS — data/content/code-pb3a.js
   Code · the machine-learning track, part PB3 "Language models", lessons
   PB3.1–PB3.5 (docs/python-plan.md, "The machine-learning track").

   Everything a listing runs is Python and NumPy in the app. PyTorch is shown
   in {code} blocks whose output is real: each program was run as shown with
   PyTorch 2.16 on a CPU. The texts here are written for these lessons.     */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function py(cap, src) { return { code: { lang: "python", cap: cap, src: src } }; }
  function out(cap, src) { return { code: { lang: "text", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  function avoid(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(s); }, msg: msg }; }

  /* ================================================================
     PB3.1 Tokens
     ================================================================ */
  K.add({ concepts: {
    "lm-token": { name: "Tokens and ids", lesson: "PB3.1", about: "text as whole numbers, and back" },
    "lm-bpe": { name: "Byte-pair encoding", lesson: "PB3.1", about: "merge the commonest pair, repeat" }
  } });

  /* the lesson's own two functions, as a module later listings import */
  var BPE = { "bpe.py": P`
"""Byte-pair encoding on characters: the functions from this lesson."""
from collections import Counter


def merge(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == pair:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out


def train(text, n):
    tokens, merges = list(text), []
    for _ in range(n):
        counts = Counter(zip(tokens, tokens[1:]))
        pair = max(counts, key=counts.get, default=None)
        if pair is None or counts[pair] < 2:
            break
        tokens = merge(tokens, pair)
        merges.append(pair)
    return merges


def encode(text, merges):
    tokens = list(text)
    for pair in merges:
        tokens = merge(tokens, pair)
    return tokens
` + "\n" };
  var STORY = Object.assign({ "story.txt": "the old boat was in the water and the old man was in the boat. the man had a red net and a red hat. the wind was in the net and the water was in the boat. the man sat in the water and the hat was in the wind.\n" }, BPE);

  K.lesson("PB3.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A network works on numbers, so text has to become numbers first.",
        "One number a **word**? Every name, typo and new word would need its own. A word not in the list could not be read at all.",
        "One number a **letter**? Nothing is ever missing, but the text gets very long, and one letter says little.",
        "Language models use pieces in between, called **tokens**: whole common words, and parts of rare ones."
      ] },
      page("Core idea"),
      run("chars", "the simplest tokens: characters to ids, and back", P`
text = "the cat sat"
vocab = sorted(set(text))
to_id = {token: i for i, token in enumerate(vocab)}

ids = [to_id[ch] for ch in text]
print(vocab)
print(ids)
print("".join(vocab[i] for i in ids))`),
      { ul: [
        "The **vocabulary** is the list of every token. A token's **id** is its place in that list.",
        "**Encode** is text to ids; **decode** is ids to text. Together they must give back exactly what you started with.",
        "The ids are only names. Id 7 is not \"more\" than id 3."
      ] },
      { h: "Byte-pair encoding, by hand" },
      { ul: [ "Start from characters. Find the pair of neighbours that appears most often, and glue it into one token. Repeat.", "On `low low lower lowest`, writing `·` for a space:" ] },
      { table: { head: ["Step", "Tokens now", "Commonest pair"], rows: [
        ["start", "`l o w · l o w · l o w e r · l o w e s t`", "`l`+`o`, 4 times (`o`+`w` ties; `l`+`o` was seen first)"],
        ["1", "`lo w · lo w · lo w e r · lo w e s t`", "`lo`+`w`, 4 times"],
        ["2", "`low · low · low e r · low e s t`", "`·`+`low`, 3 times"],
        ["3", "`low ·low ·low e r ·low e s t`", "`·low`+`e`, 2 times"],
        ["4", "`low ·low ·lowe r ·lowe s t`", "every pair is there once: stop"]
      ] } },
      run("count", "count the pairs of neighbours", P`
from collections import Counter

tokens = list("low low lower lowest")
counts = Counter(zip(tokens, tokens[1:]))
for pair, n in counts.most_common(4):
    print(pair, n)`),
      run("train", "count, merge, repeat", P`
from collections import Counter


def merge(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == pair:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out


tokens = list("low low lower lowest")
for step in range(4):
    counts = Counter(zip(tokens, tokens[1:]))
    pair = max(counts, key=counts.get)
    tokens = merge(tokens, pair)
    print(step + 1, pair, counts[pair])
print(tokens)`),
      page("Rules"),
      { ul: [
        "Training a tokeniser gives an **ordered list of merges**. That list is all it learnt.",
        "**Ties need a rule**, or two runs give two tokenisers. Here: the pair seen first in the text wins, which is what `max` does with a `Counter`.",
        "The vocabulary is the starting characters plus one new token for each merge.",
        "To encode **new** text, apply the same merges in the same order. Never count pairs again.",
        "A model works only with the tokeniser it was trained with."
      ] },
      run("encode", "new text, old merges (bpe.py holds this lesson's functions)", P`
from bpe import encode, train

merges = train("low low lower lowest", 4)
print(encode("lower slow", merges))
print(encode("glow", merges))
print(encode("new", merges))`, "", BPE),
      { ul: [ "`slow` was never in the training text, yet it is only two tokens.", "`new` falls back to letters. But `n` was never in the training text, so it is not in the vocabulary and has no id. Starting from bytes, below, mends that." ] },
      page("Variations"),
      { h: "Bytes, so no character is ever missing" },
      run("bytes", "UTF-8 writes every character as 1 to 4 bytes", P`
for text in ["cat", "café", "猫", "🐈"]:
    data = text.encode("utf-8")
    print(text, len(text), len(data), list(data))`),
      { ul: [ "There are only 256 different bytes. Start from those and the vocabulary covers every language and every emoji.", "That is the **byte** in byte-pair encoding. New tokens get ids from 256 up." ] },
      run("bytebpe", "the same loop on bytes, with real ids", P`
from collections import Counter

ids = list("née née née".encode("utf-8"))
vocab = {i: bytes([i]) for i in range(256)}
print(len(ids), "bytes")
for new in range(256, 259):
    counts = Counter(zip(ids, ids[1:]))
    a, b = max(counts, key=counts.get)
    vocab[new] = vocab[a] + vocab[b]
    out = []
    for i in ids:
        if out and (out[-1], i) == (a, b):
            out[-1] = new
        else:
            out.append(i)
    ids = out
    print(new, vocab[new])
print(ids)
print(b"".join(vocab[i] for i in ids).decode("utf-8"))`),
      { ul: [ "The first merge, `n` with half of `é`, shows that a token need not be a whole character." ] },
      { h: "Special tokens" },
      run("special", "an id that no text can spell", P`
vocab = sorted(set("abcdefghijklmnopqrstuvwxyz <|>."))
END = len(vocab)
to_id = {token: i for i, token in enumerate(vocab)}

ids = []
for document in ["one cat.", "two <|end|> dogs."]:
    ids += [to_id[ch] for ch in document] + [END]

print(ids.count(END), "ends in", len(ids), "tokens")
print("".join("[END]" if i == END else vocab[i] for i in ids))`),
      { ul: [ "A model needs marks such as \"the document ends here\" or \"the user's turn starts\". Each is a **special token** with its own id.", "The program adds them. If someone types the same characters, they must stay ordinary characters, or a stranger could end your document for you." ] },
      { h: "Tokens are not words" },
      run("words", "familiar text is cheap, unfamiliar text is dear", P`
from pathlib import Path

from bpe import encode, train

merges = train(Path("story.txt").read_text(encoding="utf-8"), 40)
for text in ["the man was in the boat", "the bandit washed", "w3 r 0k 4 u"]:
    tokens = encode(text, merges)
    print(len(text.split()), "words,", len(tokens), "tokens:", "|".join(tokens))`, "", STORY),
      { ul: [ "You pay for a model by the token, and its limit is in tokens, so words are the wrong thing to count.", "A tokeniser trained mostly on English cuts other languages, code and odd spelling into more pieces: the same message costs more." ] },
      page("Under the hood"),
      { h: "Why a model can miscount letters" },
      run("letters", "it is given ids, not spelling", P`
from bpe import encode, train

merges = train("berry berry cherry cherry merry merry", 12)
tokens = encode("cherry berry", merges)
vocab = sorted(set("bcehmry ")) + [a + b for a, b in merges]
print(tokens)
print([vocab.index(t) for t in tokens])`, "", BPE),
      { ul: [ "How many `r`s? The letters are gone: the model sees the ids alone. It can only know the spelling if training taught it.", "Your code has the text, so let code count letters." ] },
      { h: "Numbers split oddly" },
      run("numbers", "digits group by habit, not by place value", P`
from bpe import encode, train

merges = train("2024 2025 2024 2025 100 1000 100 1000 99 99", 12)
for number in ["2025", "2052", "1000", "10001", "1999"]:
    print(number, encode(number, merges))`, "", BPE),
      { ul: [ "The pieces follow what was common in the training text, so `1000` is cut as `1`, `00`, `0`, and no piece says \"thousands\". That makes sums harder to learn.", "Real tokenisers often split digits by a fixed rule for this reason.", "They also cut text at spaces and punctuation before merging, so no token runs across two words. GPT-2's has 256 bytes, 50,000 merges and one special token: 50,257 in all." ] },
      page("Pitfalls"),
      { h: "An accent in a bytes literal — SyntaxError" },
      run("pit-bytes", "b\"…\" takes ASCII only; encode the text instead", P`
data = b"café"
print(list(data))`),
      { h: "A character the vocabulary has never seen — KeyError" },
      run("pit-key", "why real tokenisers start from bytes", P`
vocab = sorted(set("the cat sat"))
to_id = {token: i for i, token in enumerate(vocab)}
print([to_id[ch] for ch in "the dog"])`),
      { h: "Half a character — UnicodeDecodeError" },
      run("pit-half", "a token can end in the middle of a character", P`
data = "é!".encode("utf-8")
print(data[1:].decode("utf-8", errors="replace"))
print(data[:1].decode("utf-8"))`),
      { h: "Counting again on the new text" },
      run("pit-again", "a second tokeniser, whose ids mean something else", P`
from bpe import encode, train

merges = train("low low lower lowest", 4)
print(encode("tell me", merges))
print(encode("tell me", train("tell me a tale, tell me", 4)))`, "", BPE),
      { h: "Three in a row" },
      run("pit-overlap", "two pairs counted, one merge made", P`
from collections import Counter

from bpe import merge

tokens = list("aaa")
print(Counter(zip(tokens, tokens[1:])))
print(merge(tokens, ("a", "a")))`, "", BPE),
      page("Connections"),
      { ul: [ "**Back:** PY1.7 — counting with a dictionary. Computer Science: character sets, UTF-8, and dictionary compression, which this method began as.", "**Next:** PB3.2 gives each id a vector, so that the numbers mean something.", "**Later:** PB3.6 counts tokens to work out what a call costs." ] },
      page("Good practice"),
      { ul: [ "Test that `decode(encode(text)) == text` on accents, emoji and empty text.", "Count tokens with the model's own tokeniser before you guess at a price.", "Save the merges with the model. One without the other is useless." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The commonest pair* and *Learn the merges*." ] },
      page("Quick reference"),
      { table: { head: ["Word", "Meaning"], rows: [
        ["token", "a piece of text the model reads as one"],
        ["vocabulary", "every token there is"],
        ["id", "a token's place in the vocabulary"],
        ["merge", "a pair of tokens glued into one"],
        ["special token", "a mark the program adds, never typed text"]
      ] } },
      { table: { head: ["You want", "Write"], rows: [
        ["neighbouring pairs", "`zip(tokens, tokens[1:])`"],
        ["the commonest, first seen on a tie", "`max(counts, key=counts.get)`"],
        ["text to bytes", "`text.encode(\"utf-8\")`"],
        ["bytes to text", "`data.decode(\"utf-8\")`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
vocab = sorted(set("banana"))
print(vocab)
print([vocab.index(ch) for ch in "nab"])`, why: "The set drops the repeats, and an id is a place in the sorted list.", concepts: ["lm-token"] },
        { id: "p2", src: P`
from collections import Counter
t = list("banana")
counts = Counter(zip(t, t[1:]))
pair = max(counts, key=counts.get)
print(pair, counts[pair])`, why: "a+n and n+a both appear twice; a+n was seen first.", concepts: ["lm-bpe"] },
        { id: "p3", src: P`
word = "naïve"
print(len(word), len(word.encode("utf-8")))`, why: "ï takes two bytes, the other letters one each.", concepts: ["lm-token"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that each token is paired with the one after it.", src: "tokens = [\"th\", \"e\", \" \", \"c\"]\nprint(list(zip(tokens, @@)))", out: "[('th', 'e'), ('e', ' '), (' ', 'c')]", answer: "tokens[1:]", concepts: ["lm-bpe"] },
        { id: "f2", q: "Fill the gap to turn the ids back into text.", src: "vocab = [\" \", \"cat\", \"s\", \"the\"]\nids = [3, 0, 1, 2]\nprint(\"\".join(@@ for i in ids))", out: "the cats", answer: "vocab[i]", concepts: ["lm-token"] }
      ],
      bug: [ { id: "b1", q: "It should merge every a+b and print ['ab', 'c', 'ab'].", src: "tokens = list(\"abcab\")\nout, i = [], 0\nwhile i < len(tokens):\n    if tokens[i:i + 2] == [\"a\", \"b\"]:\n        out.append(\"ab\")\n        i += 1\n    else:\n        out.append(tokens[i])\n        i += 1\nprint(out)", out: "['ab', 'c', 'ab']", fixedText: "prints ['ab', 'c', 'ab']", why: "A merge uses up two tokens, so i must move on by 2.", concepts: ["lm-bpe"] } ]
    },
    flashcards: [
      ["What is a token?", "A piece of text the model reads as one: a word, part of one, or a character."],
      ["What does byte-pair encoding do at each step?", "Finds the commonest pair of neighbours and glues it into one token."],
      ["What does training a tokeniser produce?", "An ordered list of merges (and so a vocabulary)."],
      ["How do you encode new text?", "Start from characters or bytes, and apply the learnt merges in order."],
      ["Why start from bytes?", "There are only 256, and they can spell any text."],
      ["Why can a model miscount letters?", "It is given token ids, not the letters inside them."],
      ["What is a special token?", "An id for a mark such as end of text, which ordinary text can never produce."]
    ],
    quiz: [
      { q: "Why not give every word its own id?", opts: ["Words are too short", "New words and typos would have none", "Networks cannot hold that many numbers", "Words have no order"], ans: 1, why: "Pieces of words can spell anything." },
      { q: "Two pairs are equally common. What matters most?", opts: ["Choosing the pair that makes a longer token", "Merging both at once", "Stopping there", "Using the same rule every time"], ans: 3, why: "Otherwise the same text gives different tokenisers." },
      { q: "`\"é\".encode(\"utf-8\")` has…", opts: ["2 bytes", "1 byte", "4 bytes", "no bytes, it is an error"], ans: 0, why: "ASCII characters take one; é takes two." },
      { q: "A message of 100 words comes to 260 tokens. The likeliest reason?", opts: ["The tokeniser is broken", "Spaces and full stops are all counted twice", "It holds text unlike the training text", "Tokens are always letters"], ans: 2, why: "Unfamiliar words, code and other languages split into more pieces." }
    ]
  });

  K.add({ tasks: {
    "PB3.1-pair": { lesson: "PB3.1", title: "The commonest pair", tier: "warm-up", minutes: 12, concepts: ["lm-token", "lm-bpe"], requires: ["py-dict"],
      statement: ["Read one line of text and split it into characters, spaces included.", "First print the size of its vocabulary: how many different characters it has. Then print the commonest pair of neighbours, joined together between `[` and `]`, and how many times it appears. If pairs tie, the one seen first wins. The line has at least two characters."],
      starter: "text = input()\n",
      examples: [{ stdin: "the cat sat on the mat", out: "10\n[at] 3" }],
      hidden: [{ stdin: "banana", out: "3\n[an] 2" }, { stdin: "to be or not to be", out: "7\n[to] 2" }, { stdin: "x y y y", out: "3\n[ y] 3" }, { stdin: "ab", out: "2\n[ab] 1" }],
      hints: ["len(set(text)) is the size of the vocabulary.", "zip(text, text[1:]) gives each character with the next one; Counter counts them.", "max(counts, key=counts.get) takes the first of the largest, because a Counter keeps the order things were first seen."],
      answer: P`
from collections import Counter

text = input()
counts = Counter(zip(text, text[1:]))
a, b = max(counts, key=counts.get)
print(len(set(text)))
print(f"[{a}{b}] {counts[(a, b)]}")` },
    "PB3.1-merges": { lesson: "PB3.1", title: "Learn the merges", tier: "core", minutes: 25, concepts: ["lm-bpe"], requires: ["py-def"],
      statement: ["The first line is the most merges to make, the second a training text, the third some new text.", "Learn byte-pair merges from the training text, starting from characters. The commonest pair wins; on a tie, the one seen first. Stop early when no pair appears at least twice.", "Print each merged token between `[` and `]` with its count, then the new text encoded with those merges, its tokens joined by `|`."],
      starter: "from collections import Counter\n\nlimit = int(input())\ntext = input()\nnew = input()\n",
      examples: [{ stdin: "3\nlow low lower lowest\nslow lowest", out: "[lo] 4\n[low] 4\n[ low] 3\ns|low| low|e|s|t" }],
      hidden: [{ stdin: "9\nbanana\nananas", out: "[an] 2\nan|an|a|s" }, { stdin: "5\naaaa aaaa\naaaaa", out: "[aa] 6\n[aaaa] 2\naaaa|a" }, { stdin: "4\nabc\ncab", out: "c|a|b" }],
      hints: ["Write merge(tokens, pair) first: walk along with a while loop, and move on by two when the pair matches.", "Each round: count the pairs of the tokens as they are now, take the commonest, merge, and remember the pair.", "For the new text, begin with list(new) and run merge once for each remembered pair, in order."],
      answer: P`
from collections import Counter

limit = int(input())
text = input()
new = input()


def merge(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == pair:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out


tokens, merges = list(text), []
for _ in range(limit):
    counts = Counter(zip(tokens, tokens[1:]))
    pair = max(counts, key=counts.get, default=None)
    if pair is None or counts[pair] < 2:
        break
    print(f"[{pair[0]}{pair[1]}] {counts[pair]}")
    tokens = merge(tokens, pair)
    merges.append(pair)

tokens = list(new)
for pair in merges:
    tokens = merge(tokens, pair)
print("|".join(tokens))` }
  }, cards: {
    "pb31-ids": { lesson: "PB3.1", kind: "write", concepts: ["lm-token"], vary: function (r) {
      var train = pick(r, ["hello world", "red green blue", "to be or not", "seven silver spoons"]);
      function f(t) { var v = Array.from(new Set(train.split(""))).sort(); return t.split("").map(function (c) { return v.indexOf(c); }).join(" "); }
      var ws = train.split(" ");
      return { prompt: "The vocabulary is the sorted set of characters in `" + train + "`. Read some text made of those characters and print its ids, split by spaces.", starter: "vocab = sorted(set(\"" + train + "\"))\n",
        cases: [{ stdin: ws[0], out: f(ws[0]) }, { stdin: ws[ws.length - 1] + " " + ws[0], out: f(ws[ws.length - 1] + " " + ws[0]) }],
        answer: "vocab = sorted(set(\"" + train + "\"))\nto_id = {ch: i for i, ch in enumerate(vocab)}\nprint(\" \".join(str(to_id[ch]) for ch in input()))" }; } },
    "pb31-bytes": { lesson: "PB3.1", kind: "predict", concepts: ["lm-token"], vary: function (r) {
      var w = pick(r, ["café", "naïve", "über", "señor", "fiancée", "plain", "Zoë", "déjà"]), n = 1 + r(3);
      return { prompt: "What does this print? (An accented letter takes two bytes in UTF-8.)", src: "text = \"" + w + "\" * " + n + "\nprint(len(text))\nprint(len(text.encode(\"utf-8\")))", why: "len counts characters in a string and bytes in bytes." }; } },
    "pb31-merge": { lesson: "PB3.1", kind: "predict", concepts: ["lm-bpe"], vary: function (r) {
      var w = pick(r, ["banana", "cocoa cocoa", "abcabcab", "tutu tut", "mississippi", "deeded"]);
      return { prompt: "One step of byte-pair encoding. What does this print?", src: "from collections import Counter\n\ntokens = list(\"" + w + "\")\ncounts = Counter(zip(tokens, tokens[1:]))\npair = max(counts, key=counts.get)\nprint(\"\".join(pair), counts[pair])", why: "The commonest pair of neighbours; the first seen wins a tie." }; } }
  } });

  /* ================================================================
     PB3.2 Embeddings
     ================================================================ */
  K.add({ concepts: {
    "lm-embed": { name: "Embeddings", lesson: "PB3.2", about: "a learnt row of numbers for each id" },
    "lm-cosine": { name: "Cosine similarity", lesson: "PB3.2", about: "do two vectors point the same way?" }
  } });

  var ZOO = P`
the cat drinks milk
the cat chases a mouse
the cat climbs a tree
the kitten drinks milk
the kitten chases a mouse
the kitten drinks water
the dog eats meat
the dog chases a ball
the dog guards the house
the puppy eats meat
the puppy chases a ball
the king rules the land
the king wears a crown
the queen rules the land
the queen wears a crown
the queen rules the house` + "\n";
  var VEC = { "text.txt": ZOO, "vectors.py": P`
"""Word vectors from counts of neighbouring words, and cosine similarity."""
from pathlib import Path

import numpy as np

SKIP = {"the", "a", "is"}


def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))


def count_vectors(file):
    lines = [[w for w in line.split() if w not in SKIP]
             for line in Path(file).read_text(encoding="utf-8").splitlines()]
    vocab = sorted({w for line in lines for w in line})
    at = {w: i for i, w in enumerate(vocab)}
    counts = np.zeros((len(vocab), len(vocab)))
    for line in lines:
        for left, right in zip(line, line[1:]):
            counts[at[left], at[right]] += 1
            counts[at[right], at[left]] += 1
    return vocab, {w: counts[at[w]] for w in vocab}
` + "\n" };
  var BIAS = Object.assign({}, VEC, { "text.txt": P`
he is the engineer
he is the engineer
she is the engineer
she is the nurse
she is the nurse
he is the nurse
he is the man
he is the man
she is the woman
she is the woman
the engineer works
the nurse works
the man works
the woman works` + "\n" });

  K.lesson("PB3.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A token's id is only a name. Nothing in 412 and 413 says whether the two words have anything in common.",
        "A model needs numbers in which `cat` is close to `kitten` and far from `crown`.",
        "So each token gets its own **vector**, a row of numbers. That row is its **embedding**."
      ] },
      page("Core idea"),
      run("onehot", "one-hot: a 1 in the token's own place", P`
import numpy as np

vocab = ["cat", "crown", "kitten", "queen"]
onehot = np.eye(len(vocab))
cat, crown, kitten, queen = onehot
print(cat)
print("cat and kitten:", cat @ kitten)
print("cat and crown: ", cat @ crown)`),
      { ul: [ "Every pair of different words scores 0, so one-hot vectors say nothing about meaning.", "They are also as long as the vocabulary: 50,000 numbers for one token, all but one of them 0." ] },
      run("table", "dense: a table with a short row for each token", P`
import numpy as np

vocab = ["cat", "crown", "kitten", "queen"]
table = np.array([[0.9, 0.1, 0.2],
                  [0.0, 0.8, 0.1],
                  [0.8, 0.1, 0.4],
                  [0.1, 0.9, 0.3]])

ids = np.array([2, 0, 2])
vectors = table[ids]
print(table.shape, "to", vectors.shape)
print(vectors)`),
      { ul: [ "These numbers were set by hand. In a real model they are **weights**, learnt like any others, and a row has hundreds or thousands of them.", "Using the table is a **row lookup**: `table[ids]`. Three ids in, three rows out." ] },
      run("cosine", "how close are two vectors?", P`
import numpy as np


def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))


cat = np.array([0.9, 0.1, 0.2])
kitten = np.array([0.8, 0.1, 0.4])
crown = np.array([0.0, 0.8, 0.1])
print(f"cat, kitten: {cosine(cat, kitten):.3f}")
print(f"cat, crown:  {cosine(cat, crown):.3f}")`),
      page("Rules"),
      { ul: [
        "The **dot product** multiplies matching numbers and adds them up. It is large when two vectors point much the same way, but it also grows with their lengths.",
        "**Cosine similarity** divides by both lengths, so only direction counts: 1 is the same way, 0 is at right angles, −1 is opposite.",
        "One number in a row seldom means anything by itself. Meaning is in how close whole rows are.",
        "Vectors from two different models cannot be compared, even if they are the same size."
      ] },
      run("length", "ten times longer, same direction", P`
import numpy as np

a = np.array([1.0, 2.0])
b = np.array([2.0, 1.0])
for name, x in [("b", b), ("10 b", 10 * b)]:
    cos = a @ x / (np.linalg.norm(a) * np.linalg.norm(x))
    print(f"{name:<5}dot {a @ x:5.1f}  cosine {cos:.3f}")`),
      run("all", "every pair at once: make each length 1, then multiply", P`
import numpy as np

rows = np.array([[0.9, 0.1, 0.2],
                 [0.8, 0.1, 0.4],
                 [0.0, 0.8, 0.1]])
unit = rows / np.linalg.norm(rows, axis=1, keepdims=True)
print(np.round(unit @ unit.T, 2))`),
      page("Variations"),
      { h: "Vectors made from a text" },
      { ul: [ "Where could such numbers come from? From the company a word keeps: words used in the same places tend to mean similar things.", "So count, for each word, which words stand next to it. Its row of counts is a vector.", "`text.txt` is a made-up text of 16 short lines, such as `the cat drinks milk`. `the` and `a` are left out, because they stand next to everything." ] },
      run("counts", "count the neighbours", P`
from collections import Counter
from pathlib import Path

near = {}
for line in Path("text.txt").read_text(encoding="utf-8").splitlines():
    words = [w for w in line.split() if w not in ("the", "a")]
    for left, right in zip(words, words[1:]):
        near.setdefault(left, Counter())[right] += 1
        near.setdefault(right, Counter())[left] += 1

for word in ["cat", "kitten", "queen"]:
    print(word, dict(near[word]))`, "", VEC),
      run("nearest", "the nearest words (vectors.py does the counting above, as arrays)", P`
from vectors import cosine, count_vectors

vocab, vec = count_vectors("text.txt")
for word in ["cat", "puppy", "king"]:
    others = [w for w in vocab if w != word]
    others.sort(key=lambda w: cosine(vec[word], vec[w]), reverse=True)
    print(word, [(w, round(float(cosine(vec[word], vec[w])), 2)) for w in others[:3]])`, "", VEC),
      { ul: [ "Nobody told it that a kitten is a cat. The two are never even in one sentence: they only share neighbours.", "Sixteen lines give rough answers too: `ball` comes near `cat` only because both stand next to `chases`." ] },
      { h: "king − man + woman" },
      run("king", "arithmetic on meanings, with hand-set vectors", P`
import numpy as np

from vectors import cosine

#                          royal  male   old
vec = {"king":   np.array([0.9,   0.7,   0.6]),
       "queen":  np.array([0.8,   0.2,   0.5]),
       "prince": np.array([0.7,   0.7,   0.1]),
       "man":    np.array([0.1,   0.7,   0.4]),
       "woman":  np.array([0.1,   0.3,   0.4])}

target = vec["king"] - vec["man"] + vec["woman"]
for word in sorted(vec, key=lambda w: -cosine(target, vec[w])):
    print(f"{word:<7}{cosine(target, vec[word]):.3f}")`, "", VEC),
      call("warn", "Do not make too much of it", [
        "It works here because the vectors were set by hand to have a `royal` part and a `male` part.",
        "Learnt vectors do show such patterns, but only for some pairs of words, and roughly.",
        "The word nearest to the answer is often `king` itself: here it comes second. Demonstrations usually leave the three input words out, and do not always say so."
      ]),
      { h: "A vector for a whole sentence" },
      run("sentence", "the mean of its words' vectors", P`
import numpy as np

from vectors import cosine

vec = {"dog": np.array([0.9, 0.1, 0.0]), "man": np.array([0.2, 0.9, 0.1]),
       "bites": np.array([0.1, 0.0, 0.9]), "sleeps": np.array([0.3, 0.1, 0.2])}


def sentence(text):
    return np.mean([vec[w] for w in text.split()], axis=0)


a = sentence("dog bites man")
print(f"{cosine(a, sentence('dog sleeps')):.3f}")
print(f"{cosine(a, sentence('man bites dog')):.3f}")`, "", VEC),
      { ul: [ "Quick, and good enough to find passages on the same subject.", "But a mean forgets the order: `dog bites man` and `man bites dog` get the same vector. PB3.3 and PB3.4 put that right." ] },
      { h: "It learns the text's habits, fair or not" },
      run("bias", "the made-up text has \"he is the engineer\" twice, \"she is the engineer\" once", P`
from vectors import cosine, count_vectors

vocab, vec = count_vectors("text.txt")
for job in ["engineer", "nurse"]:
    man, woman = cosine(vec[job], vec["man"]), cosine(vec[job], vec["woman"])
    print(f"{job:<9}man {man:.2f}  woman {woman:.2f}")`, "", BIAS),
      { ul: [ "The text said it, so the vectors say it. Vectors learnt from real writing have been shown to carry the same kind of bias.", "Never sort people by such a score without checking what it learnt." ] },
      page("Under the hood"),
      { ul: [ "A lookup is the same sum as a one-hot matrix times the table, without multiplying by all the zeros.", "So its gradient is simple too: only the rows that were used get one. A token that never appears in training keeps its random starting row." ] },
      run("grad", "a lookup is a matrix product; rows not used get no gradient", P`
import numpy as np

rng = np.random.default_rng(0)
table = rng.normal(size=(5, 3))
ids = np.array([4, 0, 4])
onehot = np.eye(5)[ids]
print(np.allclose(onehot @ table, table[ids]))

grad_out = np.ones((3, 3))          # say the loss is the sum of the outputs
print(onehot.T @ grad_out)`),
      py("the same in PyTorch (on your own computer)", P`
import torch
from torch import nn

torch.manual_seed(0)
table = nn.Embedding(num_embeddings=5, embedding_dim=3)
ids = torch.tensor([4, 0, 4])
vectors = table(ids)
print(vectors.shape)
print(torch.equal(vectors[0], table.weight[4]))

vectors.sum().backward()
print(table.weight.grad)`),
      out("what it prints", "torch.Size([3, 3])\nTrue\ntensor([[1., 1., 1.],\n        [0., 0., 0.],\n        [0., 0., 0.],\n        [0., 0., 0.],\n        [2., 2., 2.]])"),
      page("Pitfalls"),
      { h: "A comma missing between rows — SyntaxError" },
      run("pit-comma", "Python offers a guess at the cause", P`
import numpy as np

table = np.array([[0.9, 0.1 0.2],
                  [0.0, 0.8, 0.1]])
print(table.shape)`),
      { h: "An id past the end of the table — IndexError" },
      run("pit-index", "five tokens have the ids 0 to 4", P`
import numpy as np

table = np.zeros((5, 3))
print(table[np.array([0, 5])])`),
      { h: "A vector of zeros has no direction" },
      run("pit-zero", "0 / 0 is nan, and nan spreads", P`
import numpy as np

a = np.array([1.0, 2.0])
empty = np.zeros(2)
print(a @ empty / (np.linalg.norm(a) * np.linalg.norm(empty)))`),
      { h: "Ranking by dot product when lengths differ" },
      run("pit-dot", "the long vector wins, though it points elsewhere", P`
import numpy as np

query = np.array([1.0, 0.0])
rows = {"same way": np.array([2.0, 0.0]), "long": np.array([5.0, 9.0])}
print("dot:   ", max(rows, key=lambda k: query @ rows[k]))
print("cosine:", max(rows, key=lambda k: query @ rows[k] / np.linalg.norm(rows[k])))`),
      { h: "The nearest word is the word itself" },
      run("pit-self", "leave it out, or take the second", P`
from vectors import cosine, count_vectors

vocab, vec = count_vectors("text.txt")
print(max(vocab, key=lambda w: cosine(vec["cat"], vec[w])))
print(max([w for w in vocab if w != "cat"], key=lambda w: cosine(vec["cat"], vec[w])))`, "", VEC),
      page("Connections"),
      { ul: [ "**Back:** PB3.1 makes the ids. PB1.2 measured distance between rows. Maths: the scalar product and the angle between two vectors.", "**Next:** PB3.3 lets a token's vector change with the words around it.", "**Later:** PB3.8 finds the right page of your notes with exactly this similarity." ] },
      page("Good practice"),
      { ul: [ "Look at the nearest neighbours of a few words you know. It is the quickest check there is.", "Store the vectors at length 1: then a dot product is the cosine.", "Keep the name and version of the model beside any vectors you save." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *How close?* and *The nearest words*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Write"], rows: [
        ["the rows for some ids", "`table[ids]`"],
        ["a one-hot row for each id", "`np.eye(V)[ids]`"],
        ["the length of a vector", "`np.linalg.norm(a)`"],
        ["cosine similarity", "`a @ b / (norm(a) * norm(b))`"],
        ["every row at length 1", "`x / np.linalg.norm(x, axis=1, keepdims=True)`"],
        ["every pair of rows", "`unit @ unit.T`"],
        ["a sentence's vector", "`vectors.mean(axis=0)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
table = np.array([[1, 2], [3, 4], [5, 6]])
print(table[np.array([2, 0])])`, why: "Row 2 first, then row 0: a lookup keeps the order of the ids.", concepts: ["lm-embed"] },
        { id: "p2", src: P`
import numpy as np
a, b = np.array([3.0, 4.0]), np.array([6.0, 8.0])
print(a @ b)
print(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))`, why: "b is a doubled, so the direction is the same and the cosine is 1.", concepts: ["lm-cosine"] },
        { id: "p3", src: P`
import numpy as np
table = np.zeros((1000, 64))
ids = np.array([7, 7, 3, 12])
print(table[ids].shape)`, why: "One row of 64 for each of the four ids; a repeat counts again.", concepts: ["lm-embed"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that each row is divided by its own length.", src: "import numpy as np\n\nx = np.array([[3.0, 4.0], [0.0, 2.0]])\nprint(x / np.linalg.norm(x, axis=@@, keepdims=True))", out: "[[0.6 0.8]\n [0.  1. ]]", answer: "1", concepts: ["lm-cosine"] }
      ],
      bug: [ { id: "b1", q: "It should print the cosine, 0.800.", src: "import numpy as np\n\na, b = np.array([3.0, 4.0]), np.array([0.0, 5.0])\nprint(f\"{a @ b / np.linalg.norm(a):.3f}\")", out: "0.800", fixedText: "prints 0.800", why: "It divides by one length only; cosine needs both.", concepts: ["lm-cosine"] } ]
    },
    flashcards: [
      ["What is an embedding?", "A row of numbers standing for a token, learnt so that similar tokens get similar rows."],
      ["How is an embedding table used?", "As a row lookup: `table[ids]`."],
      ["What is wrong with one-hot vectors?", "They are very long, and every two different words are equally unlike."],
      ["Cosine similarity of a and b?", "`a @ b` divided by both lengths: 1 same way, 0 at right angles, −1 opposite."],
      ["Why not rank by dot product alone?", "A long vector can score higher than one that points a closer way."],
      ["What does averaging word vectors lose?", "The order of the words."],
      ["Where does bias in embeddings come from?", "From the text they learnt from: they repeat its habits."]
    ],
    quiz: [
      { q: "A table has shape (8000, 256). Looking up 10 ids gives…", opts: ["(8000, 10)", "(256, 10)", "(10, 256)", "(10, 8000)"], ans: 2, why: "One row of 256 for each id." },
      { q: "Two one-hot vectors for different words have a dot product of…", opts: ["0", "1", "the difference of their ids", "whatever training made it"], ans: 0, why: "Their 1s are in different places." },
      { q: "`cat` and `kitten` got similar count vectors because…", opts: ["they were next to each other in the text", "they are spelt alike", "they had the same number of letters", "they share neighbours"], ans: 3, why: "Words used in the same places come out close." },
      { q: "In king − man + woman, demonstrations often…", opts: ["use one-hot vectors so that the sums are exact", "leave the input words out of the search", "add the word queen beforehand", "need a neural network to subtract"], ans: 1, why: "Otherwise king itself may be the nearest." }
    ]
  });

  K.add({ tasks: {
    "PB3.2-close": { lesson: "PB3.2", title: "How close?", tier: "warm-up", minutes: 12, concepts: ["lm-cosine"], requires: ["np-vector"],
      statement: ["Two lines hold two vectors of the same size, their numbers split by spaces.", "Print the dot product, then the cosine similarity, each to three decimal places. If either vector is all zeros, print `no direction` instead of the cosine."],
      starter: "import numpy as np\n\na = np.array(input().split(), dtype=float)\nb = np.array(input().split(), dtype=float)\n",
      examples: [{ stdin: "3 4\n4 3", out: "24.000\n0.960" }],
      hidden: [{ stdin: "1 2 3\n0 0 0", out: "0.000\nno direction" }, { stdin: "1 0\n-7 0", out: "-7.000\n-1.000" }, { stdin: "2 0 1\n0 5 0", out: "0.000\n0.000" }],
      hints: ["a @ b is the dot product.", "np.linalg.norm(a) is the length of a.", "Work out both lengths first, and check that neither is 0 before you divide."],
      answer: P`
import numpy as np

a = np.array(input().split(), dtype=float)
b = np.array(input().split(), dtype=float)
print(f"{a @ b:.3f}")
size = np.linalg.norm(a) * np.linalg.norm(b)
print(f"{a @ b / size:.3f}" if size else "no direction")` },
    "PB3.2-nearest": { lesson: "PB3.2", title: "The nearest words", tier: "core", minutes: 20, concepts: ["lm-embed", "lm-cosine"], requires: ["np-array", "py-dict"],
      statement: ["`vectors.txt` has one word a line, followed by its embedding.", "Read a word from the input. Print the two words nearest to it by cosine similarity, nearest first, each with the similarity to three decimal places. Never print the word itself. If the word is not in the file, print `unknown word`."],
      starter: "from pathlib import Path\n\nimport numpy as np\n\nword = input()\nlines = Path(\"vectors.txt\").read_text(encoding=\"utf-8\").splitlines()\n",
      fs: { "vectors.txt": "cat 0.9 0.1 0.2\nkitten 0.8 0.1 0.4\nlion 4.5 1.5 0.5\ncrown 0.0 0.8 0.1\nqueen 0.2 0.9 0.3\ncastle 0.0 5.0 4.0\n" },
      examples: [{ stdin: "cat", out: "lion 0.972\nkitten 0.970" }],
      hidden: [{ stdin: "queen", out: "crown 0.959\ncastle 0.918" }, { stdin: "crown", out: "queen 0.959\ncastle 0.852" }, { stdin: "dog", out: "unknown word" }],
      hints: ["Split each line: the first part is the word, the rest are floats.", "Put the rows in one array, make every row length 1, and unit @ unit[i] gives all the similarities at once.", "Sort the words by similarity, largest first, and skip the word you were given."],
      answer: P`
from pathlib import Path

import numpy as np

word = input()
lines = Path("vectors.txt").read_text(encoding="utf-8").splitlines()
words = [line.split()[0] for line in lines]
table = np.array([line.split()[1:] for line in lines], dtype=float)

if word not in words:
    print("unknown word")
else:
    unit = table / np.linalg.norm(table, axis=1, keepdims=True)
    scores = unit @ unit[words.index(word)]
    ranked = sorted(zip(scores, words), reverse=True)
    for score, other in [r for r in ranked if r[1] != word][:2]:
        print(f"{other} {score:.3f}")` }
  }, cards: {
    "pb32-lookup": { lesson: "PB3.2", kind: "predict", concepts: ["lm-embed"], vary: function (r) {
      var rows = 3 + r(2), cols = 2 + r(2), ids = some(r, 2 + r(2), 0, rows - 1);
      return { prompt: "What does this print?", src: "import numpy as np\n\ntable = np.arange(" + rows * cols + ").reshape(" + rows + ", " + cols + ")\nids = np.array([" + ids.join(", ") + "])\nprint(table[ids].shape)\nprint(table[ids])", why: "One row of the table for each id, in the order of the ids." }; } },
    "pb32-cosine": { lesson: "PB3.2", kind: "write", concepts: ["lm-cosine"], vary: function (r) {
      /* whole-number lengths, so the answer is exact to three places */
      var ts = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [0, 2, 2], [4, 0, 4]], a = pick(r, ts), b = pick(r, ts), sg = r(2) ? 1 : -1;
      function f(x, y) { return ((x[0] * y[0] + x[1] * y[1]) / (x[2] * y[2])).toFixed(3); }
      var b2 = [b[0], sg * b[1], b[2]], c = [4, 3, 5];
      return { prompt: "Read two lines, each a vector split by spaces. Print their cosine similarity to three decimal places.", starter: "import numpy as np\n",
        cases: [{ stdin: a[0] + " " + a[1] + "\n" + b2[0] + " " + b2[1], out: f(a, b2) }, { stdin: c[0] + " " + c[1] + "\n" + a[0] + " " + a[1], out: f(c, a) }],
        answer: "import numpy as np\n\na = np.array(input().split(), dtype=float)\nb = np.array(input().split(), dtype=float)\nprint(f\"{a @ b / (np.linalg.norm(a) * np.linalg.norm(b)):.3f}\")" }; } },
    "pb32-units": { lesson: "PB3.2", kind: "predict", concepts: ["lm-cosine"], vary: function (r) {
      var k = 2 + r(8), a = some(r, 2, 1, 5), neg = r(2);
      return { prompt: "What does this print?", src: "import numpy as np\n\na = np.array([" + a.join(".0, ") + ".0])\nb = " + (neg ? "-" : "") + k + " * a\ncos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\nprint(a @ b)\nprint(f\"{cos:.1f}\")", why: neg ? "b points the opposite way: the cosine is −1 however long b is." : "b points the same way: the cosine is 1 however long b is." }; } }
  } });

  /* ================================================================
     PB3.3 Attention
     ================================================================ */
  K.add({ concepts: {
    "lm-attention": { name: "Attention", lesson: "PB3.3", about: "a weighted mix of the other tokens" },
    "lm-mask": { name: "The causal mask", lesson: "PB3.3", about: "no token may look ahead" }
  } });

  /* the lesson's softmax and attention, as a module later listings import */
  var ATT = { "attention.py": P`
"""Softmax and scaled dot-product attention, from this lesson."""
import numpy as np


def softmax(scores):
    e = np.exp(scores - scores.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def attention(Q, K, V, causal=False):
    scores = Q @ K.swapaxes(-1, -2) / np.sqrt(K.shape[-1])
    if causal:
        T = scores.shape[-1]
        scores = np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)
    weights = softmax(scores)
    return weights @ V, weights
` + "\n" };

  K.lesson("PB3.3", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "`bank` has one row in the embedding table. Yet it means one thing in *river bank* and another in *bank loan*.",
        "So a token's vector has to change with the tokens round it, and only some of those matter.",
        "**Attention** lets every token look at the others, decide how much each one matters to it, and take in a mix of them."
      ] },
      page("Core idea"),
      { ul: [
        "Each token makes three vectors. Its **query** says what it is looking for. Its **key** says what it has to offer. Its **value** is what it hands over.",
        "Compare one query with every key: a dot product each. Those are the **scores**.",
        "**Softmax** turns the scores into weights: all positive, adding up to 1.",
        "The result is the values, mixed in those proportions."
      ] },
      run("one", "one query, three tokens, numbers set by hand", P`
import numpy as np

query = np.array([2.0, 0.0])
keys = np.array([[1.0, 0.0],
                 [0.0, 1.0],
                 [0.5, 0.5]])
values = np.array([[10.0, 0.0],
                   [0.0, 10.0],
                   [5.0, 5.0]])

scores = keys @ query
weights = np.exp(scores) / np.exp(scores).sum()
print("scores ", scores)
print("weights", np.round(weights, 3))
print("mix    ", np.round(weights @ values, 2))`),
      { ul: [ "The first key matches the query best, so the mix is mostly the first value.", "Nothing is picked outright. Every token gives a little, which is what lets gradient descent adjust it." ] },
      run("bank", "the same word, two neighbours", P`
import numpy as np

#                          water  money
vec = {"river": np.array([2.0,   0.0]),
       "loan":  np.array([0.0,   2.0]),
       "bank":  np.array([1.0,   1.0])}

for other in ["river", "loan"]:
    x = np.array([vec[other], vec["bank"]])
    scores = x @ vec["bank"]
    weights = np.exp(scores) / np.exp(scores).sum()
    print(other, "bank:", weights, "->", weights @ x)`),
      { ul: [ "Here the word vectors are their own queries, keys and values, to keep it small.", "Beside `river`, `bank` leans towards water. Beside `loan`, towards money." ] },
      page("Rules"),
      { ul: [
        "For a whole sequence, stack the vectors as rows. With T tokens, `Q @ K.T` has shape **(T, T)**: row i holds token i's score for every token.",
        "Divide the scores by **√d**, where d is the length of a key.",
        "Softmax goes along each **row**, so each row adds up to 1.",
        "In a model that writes text, a token may look only at itself and what came **before**. That is the **causal mask**.",
        "All of it: `softmax(Q @ K.T / √d + mask) @ V`."
      ] },
      run("full", "every token at once", P`
import numpy as np


def softmax(scores):
    e = np.exp(scores - scores.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


x = np.array([[1.0, 0.0],
              [0.0, 2.0],
              [1.0, 1.0]])
Q, K, V = x, x, x
scores = Q @ K.T / np.sqrt(K.shape[-1])
weights = softmax(scores)
print(scores.shape)
print(np.round(weights, 3))
print(np.round(weights @ V, 3))`),
      { ul: [ "Taking away each row's largest score changes no weight, and stops `np.exp` from overflowing." ] },
      { h: "The causal mask" },
      run("mask", "minus infinity becomes a weight of 0", P`
import numpy as np

from attention import softmax

x = np.array([[1.0, 0.0],
              [0.0, 2.0],
              [1.0, 1.0]])
T = len(x)
allowed = np.tril(np.ones((T, T))) == 1
print(allowed)
scores = np.where(allowed, x @ x.T / np.sqrt(2), -np.inf)
weights = softmax(scores)
print(np.round(weights, 3))
print(np.round(weights @ x, 3))`, "", ATT),
      { ul: [ "The first token can see only itself. The last can see all three.", "In training, the model must guess each next token. Without the mask it could simply look at the answer." ] },
      page("Variations"),
      { h: "Where queries, keys and values come from" },
      run("project", "three learnt matrices, random here", P`
import numpy as np

from attention import attention

rng = np.random.default_rng(0)
T, d_model, d = 5, 8, 4
x = rng.normal(size=(T, d_model))
W_q = rng.normal(size=(d_model, d))
W_k = rng.normal(size=(d_model, d))
W_v = rng.normal(size=(d_model, d))

out, weights = attention(x @ W_q, x @ W_k, x @ W_v, causal=True)
print("weights", weights.shape, "out", out.shape)
print("rows add up to 1:", np.allclose(weights.sum(axis=1), 1))`, "", ATT),
      { ul: [ "`W_q`, `W_k` and `W_v` are the weights that training sets. They are the same for every token, so the sequence can be any length.", "This is **self-attention**: queries, keys and values all come from one sequence." ] },
      { h: "The mask keeps the past fixed" },
      run("past", "change the last token and see who notices", P`
import numpy as np

from attention import attention

x = np.random.default_rng(0).normal(size=(4, 6))
changed = x.copy()
changed[-1] += 5
for causal in (False, True):
    before, _ = attention(x, x, x, causal)
    after, _ = attention(changed, changed, changed, causal)
    same = [bool(np.allclose(b, a)) for b, a in zip(before, after)]
    print("mask" if causal else "none", same)`, "", ATT),
      { h: "Several heads" },
      run("heads", "split the numbers, attend in parallel, join again", P`
import numpy as np

from attention import attention

T, d_model, heads = 4, 6, 2
x = np.random.default_rng(0).normal(size=(T, d_model))

split = x.reshape(T, heads, d_model // heads).swapaxes(0, 1)
out, weights = attention(split, split, split, causal=True)
joined = out.swapaxes(0, 1).reshape(T, d_model)
print("split  ", split.shape)
print("weights", weights.shape)
print("joined ", joined.shape)`, "", ATT),
      { ul: [ "One set of weights can follow one kind of link. Several **heads** can follow several: the word before, say, and the subject of the sentence.", "Each head works on its own slice of the numbers, so two heads cost about the same as one large one. In a transformer the slices are cut from the queries, keys and values." ] },
      { h: "Attention alone does not know the order" },
      run("order", "shuffle the tokens, and the outputs are only shuffled", P`
import numpy as np

from attention import attention

x = np.random.default_rng(0).normal(size=(4, 3))
order = np.array([2, 0, 3, 1])
a, _ = attention(x, x, x)
b, _ = attention(x[order], x[order], x[order])
print(np.allclose(a[order], b))`, "", ATT),
      { ul: [ "With no mask, the same tokens in another order get the same vectors. So a transformer adds a vector for each **position**: PB3.4." ] },
      page("Under the hood"),
      { h: "Why divide by √d?" },
      run("scale", "longer keys give bigger scores, and softmax goes all or nothing", P`
import numpy as np

from attention import softmax

rng = np.random.default_rng(0)
print("   d  spread  top weight  after / sqrt(d)")
for d in (4, 64, 1024):
    q = rng.normal(size=(500, 1, d))
    k = rng.normal(size=(500, 8, d))
    scores = (q @ k.swapaxes(1, 2))[:, 0]
    raw = softmax(scores).max(axis=1).mean()
    scaled = softmax(scores / np.sqrt(d)).max(axis=1).mean()
    print(f"{d:>4}{scores.std():>8.1f}{raw:>12.2f}{scaled:>17.2f}")`, "", ATT),
      { ul: [ "A dot product of d random numbers spreads out like √d. With d = 1,024 nearly all the weight lands on one token, and almost no gradient reaches the rest.", "Divided by √d, the top weight stays about the same however long the keys are." ] },
      { h: "The cost" },
      run("cost", "twice the text, four times the scores", P`
for T in (1_000, 2_000, 10_000, 100_000):
    print(f"{T:>7,} tokens {T * T:>14,} scores {T * T * 4 / 1e6:>8,.0f} MB")`),
      { ul: [ "That is for one head in one layer, at 4 bytes a score: O(T²). It is a large part of why long inputs cost more.", "Real systems avoid storing the whole table, but the work still grows this way unless the method is changed." ] },
      py("the same sum in PyTorch (on your own computer)", P`
import torch
import torch.nn.functional as F

x = torch.tensor([[1.0, 0.0], [0.0, 2.0], [1.0, 1.0]])
out = F.scaled_dot_product_attention(x, x, x, is_causal=True)
print(out.numpy().round(3))`),
      out("what it prints: the masked listing's answer", "[[1.    0.   ]\n [0.056 1.888]\n [0.599 1.203]]"),
      page("Pitfalls"),
      { h: "A bracket left open — SyntaxError" },
      run("pit-bracket", "Python points at the bracket that was never closed", P`
import numpy as np

x = np.eye(3)
scores = (x @ x.T / np.sqrt(3)
print(scores)`),
      { h: "Forgetting the transpose — ValueError" },
      run("pit-transpose", "(3, 2) @ (3, 2) does not fit; Q @ K.T does", P`
import numpy as np

Q = np.ones((3, 2))
K = np.ones((3, 2))
print((Q @ K.T).shape)
print(Q @ K)`),
      { h: "A mask of 0 instead of minus infinity" },
      run("pit-zero", "a score of 0 still gets a weight", P`
import numpy as np

from attention import softmax

scores = np.array([[2.0, 1.0, 3.0]])
allowed = np.array([[True, True, False]])
print(np.round(softmax(np.where(allowed, scores, 0)), 3))
print(np.round(softmax(np.where(allowed, scores, -np.inf)), 3))`, "", ATT),
      { h: "Softmax down the columns" },
      run("pit-axis", "each row should add up to 1", P`
import numpy as np

scores = np.array([[1.0, 2.0], [0.0, 5.0]])
e = np.exp(scores)
print(np.round((e / e.sum(axis=0)).sum(axis=1), 3))
print(np.round((e / e.sum(axis=1, keepdims=True)).sum(axis=1), 3))`),
      { h: "Large scores overflow" },
      run("pit-overflow", "inf / inf is nan; take the largest away first", P`
import numpy as np

scores = np.array([1000.0, 999.0])
with np.errstate(over="ignore", invalid="ignore"):
    print(np.exp(scores) / np.exp(scores).sum())
e = np.exp(scores - scores.max())
print(np.round(e / e.sum(), 3))`),
      page("Connections"),
      { ul: [ "**Back:** PB3.2 — the dot product as closeness. Softmax gives probabilities, as PB1.5's sigmoid did for two classes. Computer Science: O(n²).", "**Next:** PB3.4 puts attention in a block, with positions and a feed-forward layer.", "**Later:** PB3.6 — why long prompts cost time and money." ] },
      page("Good practice"),
      { ul: [ "Write the shape beside each line: `(T, d) @ (d, T) → (T, T)`.", "Check that every row of weights adds up to 1, and that the top right is all 0.", "Do not read the weights as a full reason for what a model said. They show where one layer looked, no more." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Who gets the attention?* and *No looking ahead*." ] },
      page("Quick reference"),
      { table: { head: ["Step", "Code", "Shape"], rows: [
        ["queries, keys, values", "`x @ W_q`, `x @ W_k`, `x @ W_v`", "(T, d)"],
        ["scores", "`Q @ K.T / np.sqrt(d)`", "(T, T)"],
        ["mask", "`np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)`", "(T, T)"],
        ["weights", "softmax along `axis=-1`", "(T, T)"],
        ["output", "`weights @ V`", "(T, d)"],
        ["h heads", "`x.reshape(T, h, d // h).swapaxes(0, 1)`", "(h, T, d/h)"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
import numpy as np
Q = np.ones((5, 16))
K = np.ones((5, 16))
V = np.ones((5, 16))
print((Q @ K.T).shape, (Q @ K.T @ V).shape)`, why: "A score for each pair of tokens, then one mixed value a token.", concepts: ["lm-attention"] },
        { id: "p2", src: P`
import numpy as np
print(np.tril(np.ones((3, 3), dtype=int)))`, why: "Row i keeps columns 0 to i: each token sees itself and the ones before.", concepts: ["lm-mask"] },
        { id: "p3", src: P`
import numpy as np
scores = np.array([3.0, 3.0, 3.0, 3.0])
e = np.exp(scores - scores.max())
print(e / e.sum())`, why: "Equal scores share the weight equally, whatever their size.", concepts: ["lm-attention"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the blocked score gets a weight of exactly 0.", src: "import numpy as np\n\nscores = np.array([1.0, 1.0, 9.0])\nscores = np.where([True, True, False], scores, @@)\ne = np.exp(scores)\nprint(e / e.sum())", out: "[0.5 0.5 0. ]", answer: "-np.inf", concepts: ["lm-mask"] }
      ],
      bug: [ { id: "b1", q: "Each row of weights should add up to 1. It should print [1. 1.].", src: "import numpy as np\n\ne = np.exp(np.array([[0.0, 1.0], [2.0, 0.0]]))\nweights = e / e.sum()\nprint(weights.sum(axis=1).round(3))", out: "[1. 1.]", fixedText: "prints [1. 1.]", why: "e.sum() is one total for the whole table: use axis=1, keepdims=True.", concepts: ["lm-attention"] } ]
    },
    flashcards: [
      ["Query, key and value: what is each for?", "Query: what I am looking for. Key: what I have to offer. Value: what I hand over."],
      ["The formula for attention?", "`softmax(Q @ K.T / √d) @ V`, with a mask if it must not look ahead."],
      ["What shape are the weights for T tokens?", "(T, T): one row for each token doing the looking."],
      ["Why divide by √d?", "Scores spread out as d grows, and softmax would put nearly all the weight on one token."],
      ["What does the causal mask do?", "Sets the scores for later tokens to −∞, so their weights are 0."],
      ["Why have several heads?", "Each can follow a different kind of link between tokens."],
      ["How does attention's cost grow with length?", "With its square: twice the tokens, four times the scores."]
    ],
    quiz: [
      { q: "Row 3 of the weights tells you…", opts: ["how much each token looks at token 3", "which token comes after token 3 in the text", "the value vector of token 3", "how much token 3 looks at each token"], ans: 3, why: "A row belongs to the query, the one that is looking." },
      { q: "Why mask with −∞ and not 0?", opts: ["Softmax turns a score of 0 into a positive weight", "0 is slower", "It saves memory, because infinite scores need not be stored at all", "NumPy cannot compare zeros"], ans: 0, why: "exp(0) is 1; exp(−∞) is 0." },
      { q: "Without positions or a mask, *dog bites man* and *man bites dog* give `dog`…", opts: ["no vector", "a random vector each time", "the same vector", "opposite vectors, one the negative of the other"], ans: 2, why: "The mix is the same whatever order the tokens are in." },
      { q: "A prompt grows from 1,000 to 3,000 tokens. The table of scores grows…", opts: ["3 times", "9 times", "not at all, since d is fixed", "by 2,000"], ans: 1, why: "3 × 3: a row and a column for each token." }
    ]
  });

  K.add({ tasks: {
    "PB3.3-weights": { lesson: "PB3.3", title: "Who gets the attention?", tier: "warm-up", minutes: 15, concepts: ["lm-attention"], requires: ["np-vector"],
      statement: ["The first line is a query. Each later line is one token's key, of the same length d.", "Print the attention weights on one line, to three decimal places, split by spaces: the dot products, divided by √d, through softmax. Then print the number of the token that gets most, counting from 0. Large scores must not overflow."],
      starter: "import sys\n\nimport numpy as np\n\nquery = np.array(input().split(), dtype=float)\nkeys = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "2 0\n1 0\n0 1\n0.5 0.5", out: "0.576 0.140 0.284\n0" }],
      hidden: [{ stdin: "1 1 1 1\n0 0 0 0\n1 1 0 0", out: "0.269 0.731\n1" }, { stdin: "100 0\n30 5\n29.98 0", out: "0.804 0.196\n0" }, { stdin: "3\n-1\n0\n0.5", out: "0.009 0.181 0.810\n2" }],
      hints: ["keys @ query gives one score for each key.", "The length of the query is query.size: divide by its square root.", "Take scores.max() away before np.exp, and divide by the total. argmax gives the winner's place."],
      answer: P`
import sys

import numpy as np

query = np.array(input().split(), dtype=float)
keys = np.array([line.split() for line in sys.stdin], dtype=float)
scores = keys @ query / np.sqrt(query.size)
e = np.exp(scores - scores.max())
weights = e / e.sum()
print(" ".join(f"{w:.3f}" for w in weights))
print(weights.argmax())` },
    "PB3.3-causal": { lesson: "PB3.3", title: "No looking ahead", tier: "core", minutes: 25, concepts: ["lm-attention", "lm-mask"], requires: ["np-array"],
      statement: ["Each line is one token's vector. Use the vectors themselves as queries, keys and values.", "Work out scaled dot-product attention with a causal mask, and print each token's new vector on its own line, to three decimal places, split by spaces."],
      starter: "import sys\n\nimport numpy as np\n\nx = np.array([line.split() for line in sys.stdin], dtype=float)\nT, d = x.shape\n",
      examples: [{ stdin: "1 0\n0 2\n1 1", out: "1.000 0.000\n0.056 1.888\n0.599 1.203" }],
      hidden: [{ stdin: "4 3 1", out: "4.000 3.000 1.000" }, { stdin: "1 2 0\n1 2 0\n0 0 5\n2 1 1", out: "1.000 2.000 0.000\n1.000 2.000 0.000\n0.000 0.000 5.000\n1.200 1.031 1.737" }, { stdin: "0.5\n1.5\n2.5", out: "0.500\n1.318\n2.412" }],
      hints: ["The scores are x @ x.T / np.sqrt(d), of shape (T, T).", "np.tril(np.ones((T, T))) == 1 is True where looking is allowed. np.where puts -np.inf everywhere else.", "Softmax each row: axis=1 and keepdims=True, for the maximum and the total alike."],
      answer: P`
import sys

import numpy as np

x = np.array([line.split() for line in sys.stdin], dtype=float)
T, d = x.shape
scores = x @ x.T / np.sqrt(d)
scores = np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)
e = np.exp(scores - scores.max(axis=1, keepdims=True))
weights = e / e.sum(axis=1, keepdims=True)
for row in weights @ x:
    print(" ".join(f"{v:.3f}" for v in row))` }
  }, cards: {
    "pb33-shape": { lesson: "PB3.3", kind: "predict", concepts: ["lm-attention"], vary: function (r) {
      var T = 3 + r(9), d = 4 * (1 + r(8)), v = 2 + r(6);
      return { prompt: "What does this print?", src: "import numpy as np\n\nQ = np.zeros((" + T + ", " + d + "))\nK = np.zeros((" + T + ", " + d + "))\nV = np.zeros((" + T + ", " + v + "))\nscores = Q @ K.T\nprint(scores.shape)\nprint((scores @ V).shape)", why: "A score for each pair of tokens, then one mixed value for each token." }; } },
    "pb33-softmax": { lesson: "PB3.3", kind: "write", concepts: ["lm-attention"], vary: function (r) {
      function soft(xs) { var m = Math.max.apply(null, xs), e = xs.map(function (x) { return Math.exp(x - m); }), s = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (x) { return x / s; }); }
      function clear(ws) { return ws.every(function (w) { var f = (w * 1000) % 1; return Math.abs(f - 0.5) > 0.02; }); }
      function f(xs) { return soft(xs).map(function (w) { return w.toFixed(3); }).join(" "); }
      var xs;
      do { xs = some(r, 3, 0, 6); } while (!clear(soft(xs)));
      return { prompt: "Read a line of scores and print their softmax to three decimal places, split by spaces. Scores as large as 1000 must work.", starter: "import numpy as np\n",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "1000 998 1000", out: f([1000, 998, 1000]) }],
        answer: "import numpy as np\n\nscores = np.array(input().split(), dtype=float)\ne = np.exp(scores - scores.max())\nprint(\" \".join(f\"{w:.3f}\" for w in e / e.sum()))" }; } },
    "pb33-mask": { lesson: "PB3.3", kind: "predict", concepts: ["lm-mask"], vary: function (r) {
      var T = 3 + r(4), row = r(T);
      return { prompt: "What does this print?", src: "import numpy as np\n\nallowed = np.tril(np.ones((" + T + ", " + T + "), dtype=int))\nprint(allowed[" + row + "])\nprint(allowed.sum())", why: "Token " + row + " may look at tokens 0 to " + row + "." }; } },
    "pb33-seen": { lesson: "PB3.3", kind: "write", concepts: ["lm-mask"], vary: function (r) {
      /* the four add up to a multiple of 4, so no mean ends on a rounding edge */
      function f(xs) { return xs.map(function (_, i) { return (xs.slice(0, i + 1).reduce(function (a, b) { return a + b; }, 0) / (i + 1)).toFixed(2); }).join(" "); }
      var xs = some(r, 3, 0, 8); xs.push((4 - (xs[0] + xs[1] + xs[2]) % 4) % 4);
      return { prompt: "Read one number for each token. With all scores equal and a causal mask, each token gets the mean of itself and those before it. Print the results to two decimal places, split by spaces, using a mask made with `np.tril`.", starter: "import numpy as np\n",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "7", out: "7.00" }], rules: [uses(/tril/, "Make the mask with np.tril.")],
        answer: "import numpy as np\n\nx = np.array(input().split(), dtype=float)\nallowed = np.tril(np.ones((x.size, x.size)))\nweights = allowed / allowed.sum(axis=1, keepdims=True)\nprint(\" \".join(f\"{v:.2f}\" for v in weights @ x))" }; } }
  } });

  /* ================================================================
     PB3.4 A transformer
     ================================================================ */
  K.add({ concepts: {
    "lm-block": { name: "The transformer block", lesson: "PB3.4", about: "look round, then think" },
    "lm-loss": { name: "Next-token loss", lesson: "PB3.4", about: "how surprised was it by the next token?" },
    "lm-sampling": { name: "Sampling", lesson: "PB3.4", about: "temperature and top-k" }
  } });

  /* the whole model, as the "whole" listing writes it */
  var GPT_SRC = P`
import numpy as np


def softmax(x):
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def layer_norm(x):
    return (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + 1e-5)


def attend(x, w, heads):
    T, d = x.shape
    q, k, v = ((x @ w[name]).reshape(T, heads, d // heads).swapaxes(0, 1)
               for name in ("q", "k", "v"))
    scores = q @ k.swapaxes(1, 2) / np.sqrt(d // heads)
    scores = np.where(np.tril(np.ones((T, T))) == 1, scores, -np.inf)
    return (softmax(scores) @ v).swapaxes(0, 1).reshape(T, d) @ w["join"]


def block(x, w, heads):
    x = x + attend(layer_norm(x), w, heads)
    return x + np.maximum(0, layer_norm(x) @ w["up"]) @ w["down"]


def make(V, window, d, layers, seed=0):
    rng = np.random.default_rng(seed)
    new = lambda *shape: rng.normal(0, 0.05, shape)
    return {"tok": new(V, d), "pos": new(window, d), "out": new(d, V),
            "blocks": [{"q": new(d, d), "k": new(d, d), "v": new(d, d), "join": new(d, d),
                        "up": new(d, 4 * d), "down": new(4 * d, d)} for _ in range(layers)]}


def forward(ids, model, heads=2):
    x = model["tok"][ids] + model["pos"][:len(ids)]
    for w in model["blocks"]:
        x = block(x, w, heads)
    return layer_norm(x) @ model["out"]`;
  var GPT = { "gpt.py": "\"\"\"This lesson's transformer: the forward pass, with random weights.\"\"\"\n" + GPT_SRC + "\n" };

  K.lesson("PB3.4", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Attention mixes what tokens know. By itself it does not know the order, and mixing is all it does.",
        "A **transformer** adds what is missing: positions, a small network to work on each mix, and a way to stack many layers so that they can still be trained.",
        "Its one job: given some tokens, say how likely each token in the vocabulary is to come **next**. Writing is doing that again and again."
      ] },
      page("Core idea"),
      { table: { head: ["Part", "What it does", "Shape out"], rows: [
        ["token table + position table", "what each token is, and where it is", "(T, d)"],
        ["block, repeated", "attention looks round, feed-forward works on each token", "(T, d)"],
        ["output matrix", "a score for every token in the vocabulary", "(T, V)"],
        ["softmax", "the scores as probabilities", "(T, V)"]
      ] } },
      { ul: [ "T is the number of tokens, d the length of each vector and V the size of the vocabulary." ] },
      run("embed", "what it is, plus where it is", P`
import numpy as np

rng = np.random.default_rng(0)
V, window, d = 10, 8, 4
tok = rng.normal(size=(V, d))
pos = rng.normal(size=(window, d))

ids = np.array([3, 7, 3])
x = tok[ids] + pos[:len(ids)]
print(x.shape)
print("token 3, both places, before:", np.allclose(tok[ids][0], tok[ids][2]))
print("token 3, both places, after: ", np.allclose(x[0], x[2]))`),
      { ul: [ "The position table has one learnt row for each place, and is a lookup like the token table.", "Now the same token in two places is two different vectors, so order can matter." ] },
      { h: "The whole forward pass" },
      run("whole", "a small GPT-style model: random weights, real shapes", GPT_SRC + P`



ids = np.array([3, 7, 3, 1, 9])
logits = forward(ids, make(V=10, window=8, d=16, layers=2))
print("logits", logits.shape)
print("next: ", np.round(softmax(logits[-1]), 2))`),
      { ul: [
        "`forward` gives one row of **logits**, raw scores, for each token. The last row is about the token that has not been written yet.",
        "The weights are random, so every token is about equally likely. Training changes the numbers, never this code.",
        "`gpt.py`, beside the listings below, holds these functions."
      ] },
      page("Rules"),
      { ul: [
        "**Residual:** each part adds to `x` and never replaces it: `x = x + part(x)`.",
        "**Layer norm:** before each part, give every token's vector a mean of 0 and a spread of 1.",
        "**Feed-forward:** two matrices with a ReLU between, on each token by itself. It is usually 4 times wider inside.",
        "A block takes (T, d) and returns (T, d). That is why blocks can be stacked.",
        "The **context window** is the most tokens it can see at once. What does not fit is not seen at all."
      ] },
      call("tip", "Left out to keep it short", [ "Real layer norms also learn a scale and a shift for each number, and most matrices have a bias to add.", "Many models use a smoother curve than ReLU, and another way to mark positions. The plan is the same." ]),
      page("Variations"),
      { h: "The loss: next-token cross-entropy" },
      run("shift", "the text is its own answer sheet", P`
text = "hello"
inputs, targets = text[:-1], text[1:]
for i in range(len(inputs)):
    print(f"given {inputs[:i + 1]!r:<8} predict {targets[i]!r}")`),
      { ul: [ "The targets are the inputs moved along by one. Nobody has to label anything.", "Thanks to the causal mask, one pass trains on every position at once." ] },
      run("loss", "minus the log of the probability it gave the right token", P`
import numpy as np

from gpt import forward, make, softmax

V = 10
ids = np.random.default_rng(1).integers(0, V, size=9)
inputs, targets = ids[:-1], ids[1:]
probs = softmax(forward(inputs, make(V, window=8, d=16, layers=2)))
right = probs[np.arange(len(targets)), targets]
print(f"loss of the random model  {-np.log(right).mean():.2f}")
print(f"loss of a uniform guess   {np.log(V):.2f}")
for p in (0.5, 0.9, 0.01):
    print(f"p = {p}: loss {-np.log(p):.2f}")`, "", GPT),
      { ul: [ "It is the cross-entropy of PB1.5, with V classes in place of two.", "Know the starting point: a model that knows nothing scores about **ln V**. A loss far above that at the start means a bug, or weights that start too large." ] },
      { h: "Temperature" },
      run("temp", "divide the logits before softmax", P`
import numpy as np

from gpt import softmax

logits = np.array([2.0, 1.0, 0.0, -1.0])
for temperature in (0.5, 1.0, 2.0):
    print(temperature, np.round(softmax(logits / temperature), 3))`, "", GPT),
      { ul: [ "Below 1, the likely tokens become likelier: safer and duller. Above 1, the choices even out: more varied, more mistakes." ] },
      { h: "Top-k" },
      run("topk", "only the k best may be picked", P`
import numpy as np

from gpt import softmax


def top_k(logits, k):
    cut = np.sort(logits)[-k]
    return np.where(logits >= cut, logits, -np.inf)


logits = np.array([2.0, 1.0, 0.0, -1.0])
print(np.round(softmax(top_k(logits, 2)), 3))
rng = np.random.default_rng(0)
print(rng.choice(4, size=12, p=softmax(top_k(logits, 2))))`, "", GPT),
      { ul: [ "A large vocabulary has thousands of unlikely tokens, and together they get picked now and then. Top-k rules them out." ] },
      { h: "Writing: predict, pick, add, repeat" },
      run("generate", "one token at a time, inside the window", P`
import numpy as np

from gpt import forward, make, softmax


def generate(model, ids, n, window, temperature=1.0, seed=0):
    rng = np.random.default_rng(seed)
    ids = list(ids)
    for _ in range(n):
        logits = forward(np.array(ids[-window:]), model)[-1]
        ids.append(int(rng.choice(len(logits), p=softmax(logits / temperature))))
    return ids


letters = "abcdefgh "
model = make(len(letters), window=6, d=16, layers=2)
for seed in (0, 1):
    print("".join(letters[i] for i in generate(model, [0], 20, 6, seed=seed)))`, "", GPT),
      { ul: [ "`ids[-window:]` keeps the most recent tokens. The older ones are forgotten.", "Untrained, it writes nonsense. PB3.5 trains one." ] },
      page("Under the hood"),
      { h: "Why add, and why normalise?" },
      run("residual", "a signal through 20 layers", P`
import numpy as np

from gpt import layer_norm

rng = np.random.default_rng(0)
d = 64
start = rng.normal(size=(1, d))
plain = added = start
for _ in range(20):
    W = rng.normal(0, 1 / np.sqrt(d), (d, d))
    plain = np.maximum(0, plain @ W)
    added = added + np.maximum(0, layer_norm(added) @ W)
print(f"at the start:      size {start.std():.4f}")
print(f"replace each time: size {plain.std():.4f}")
print(f"add each time:     size {added.std():.4f}")`, "", GPT),
      { ul: [ "Replaced at each layer, the signal has nearly died out by the end, and so would the gradients on the way back.", "Added, it survives. A layer has only to learn a change, and the gradient has a straight road down through the sums." ] },
      { h: "Counting the parameters" },
      run("count", "by adding up the arrays, and by a formula", P`
from gpt import make

V, window, d, layers = 50, 32, 64, 3
model = make(V, window, d, layers)
arrays = [model["tok"], model["pos"], model["out"]]
for w in model["blocks"]:
    arrays += w.values()
print(sum(a.size for a in arrays))
print(V * d + window * d + layers * 12 * d * d + d * V)`, "", GPT),
      { ul: [ "In a block: four d × d matrices for attention, and d × 4d twice for feed-forward. That is 12d².", "So doubling d makes the blocks four times larger." ] },
      run("gpt2", "the smallest GPT-2, from its published sizes", P`
V, window, d, layers = 50257, 1024, 768, 12
attention = 4 * (d * d + d)
feed_forward = (d * 4 * d + 4 * d) + (4 * d * d + d)
norms = 2 * 2 * d
total = V * d + window * d + layers * (attention + feed_forward + norms) + 2 * d
print(f"{total:,}")`),
      { ul: [ "Here the biases and layer-norm weights are counted. The output matrix is not: GPT-2 uses the token table again for it.", "At 4 bytes each, that is about 500 MB." ] },
      page("Pitfalls"),
      { h: "A hyphen in a name — SyntaxError" },
      run("pit-hyphen", "Python reads top minus k", P`
top-k = 5
print(top-k)`),
      { h: "More tokens than the window — ValueError" },
      run("pit-window", "eight positions, ten tokens: crop first", P`
import numpy as np

from gpt import forward, make

model = make(V=10, window=8, d=16, layers=1)
ids = np.arange(10)
print(forward(ids[-8:], model).shape)
print(forward(ids, model).shape)`, "", GPT),
      { h: "Targets that were never moved along" },
      run("pit-shift", "a model that only copies its input looks perfect", P`
import numpy as np

from gpt import softmax

ids = np.array([3, 1, 4, 1, 5])
copycat = softmax(20.0 * np.eye(6)[ids])
rows = np.arange(4)
print(f"wrong, ids[:-1]: {-np.log(copycat[rows, ids[:-1]]).mean():.2f}")
print(f"right, ids[1:]:  {-np.log(copycat[rows, ids[1:]]).mean():.2f}")`, "", GPT),
      { h: "Temperature 0" },
      run("pit-zero", "a division by zero; take the argmax instead", P`
import numpy as np

from gpt import softmax

logits = np.array([2.0, 1.0, 0.0])
with np.errstate(all="ignore"):
    print(softmax(logits / 0))
print(logits.argmax())`, "", GPT),
      { h: "Always taking the likeliest token" },
      run("pit-greedy", "the first line goes round for ever; the second is sampled", P`
import numpy as np

from gpt import softmax

words = ["the", "cat", "sat", "on", "mat", "."]
#                  the cat sat on  mat .
logits = np.array([[0, 3, 0, 0, 2, 0],    # after the
                   [0, 0, 3, 1, 0, 1],    # after cat
                   [0, 0, 0, 3, 0, 1],    # after sat
                   [3, 0, 0, 0, 0, 0],    # after on
                   [0, 0, 0, 0, 0, 3],    # after mat
                   [3, 0, 0, 0, 0, 0]])   # after .
rng = np.random.default_rng(1)
for greedy in (True, False):
    ids = [0]
    for _ in range(11):
        row = logits[ids[-1]]
        ids.append(int(row.argmax() if greedy else rng.choice(6, p=softmax(row / 1.5))))
    print(" ".join(words[i] for i in ids))`, "", GPT),
      page("Connections"),
      { ul: [ "**Back:** PB3.3 is the heart of the block. PB1.9 is the feed-forward part, and PB1.10 is how all of it is trained.", "**Next:** PB3.5 trains one on a small text.", "**Later:** PB3.6 sets temperature and works within the context window of a real model." ] },
      page("Good practice"),
      { ul: [ "Check the loss before any training: it should be near ln V.", "Change the last token and check that no earlier row of logits moves. If one does, the mask is wrong.", "Fix the seed when you compare two temperatures, or you are comparing luck." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Count the parameters*, *How surprised?* and *Pick the next token*." ] },
      page("Quick reference"),
      { table: { head: ["Step", "Code"], rows: [
        ["start", "`x = tok[ids] + pos[:T]`"],
        ["look round", "`x = x + attend(layer_norm(x))`"],
        ["work on each token", "`x = x + feed_forward(layer_norm(x))`"],
        ["finish", "`logits = layer_norm(x) @ out`"],
        ["targets", "`ids[1:]`, for the inputs `ids[:-1]`"],
        ["loss", "`-np.log(probs[np.arange(T), targets]).mean()`"],
        ["knowing nothing", "`np.log(V)`"],
        ["temperature", "`softmax(logits / temperature)`"],
        ["top-k", "`np.where(logits >= np.sort(logits)[-k], logits, -np.inf)`"],
        ["pick", "`rng.choice(V, p=probs)`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
ids = [5, 2, 9, 4]
inputs, targets = ids[:-1], ids[1:]
print(inputs)
print(targets)`, why: "Each target is the token after its input.", concepts: ["lm-loss"] },
        { id: "p2", src: P`
import numpy as np
from gpt import forward, make
model = make(V=30, window=8, d=16, layers=3)
print(forward(np.array([1, 2, 3, 4]), model).shape)`, fs: GPT, why: "A row for each of the 4 tokens, a score for each of the 30 in the vocabulary.", concepts: ["lm-block"] },
        { id: "p3", src: P`
import numpy as np
logits = np.array([0.5, 4.0, 1.0, 3.0])
cut = np.sort(logits)[-2]
print(logits >= cut)`, why: "The second largest is 3.0, so two tokens stay.", concepts: ["lm-sampling"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap to work out what a uniform guess over 27 characters scores.", src: "import numpy as np\n\nprint(f\"{np.@@(27):.3f}\")", out: "3.296", answer: "log", concepts: ["lm-loss"] }
      ],
      bug: [ { id: "b1", q: "A low temperature should make the best token more likely. It should print True.", src: "import numpy as np\n\n\ndef probs(logits, temperature):\n    e = np.exp(logits * temperature)\n    return e / e.sum()\n\n\nlogits = np.array([2.0, 1.0])\nprint(bool(probs(logits, 0.5)[0] > probs(logits, 1.0)[0]))", out: "True", fixedText: "prints True", why: "Divide by the temperature: a small one then stretches the gaps.", concepts: ["lm-sampling"] } ]
    },
    flashcards: [
      ["What are the two parts of a transformer block?", "Attention, then a feed-forward network, each with a layer norm before it and its input added back."],
      ["Why add positions?", "Attention alone cannot tell one order of the tokens from another."],
      ["What is a residual connection?", "`x = x + part(x)`: the layer adds a change, so signal and gradient get through a deep stack."],
      ["What are logits?", "Raw scores, one for each token in the vocabulary, before softmax."],
      ["What are the targets for `ids[:-1]`?", "`ids[1:]`: the same text, moved along by one."],
      ["What loss should an untrained model have?", "About ln V, the same as a uniform guess."],
      ["What does a low temperature do?", "Makes the likely tokens likelier still: safer, less varied text."],
      ["What does top-k do?", "Lets only the k best-scoring tokens be picked."]
    ],
    quiz: [
      { q: "An untrained model with 65 characters should start with a loss of about…", opts: ["0", "1/65", "4.17", "65"], ans: 2, why: "ln 65 is 4.17." },
      { q: "Which part works on each token by itself?", opts: ["The feed-forward network", "Attention", "The causal mask, which hides the later tokens from the earlier ones", "The softmax over scores"], ans: 0, why: "Attention is the only part where tokens exchange anything." },
      { q: "Doubling d makes the blocks' weights…", opts: ["twice as many", "the same", "sixteen times as many", "four times as many"], ans: 3, why: "They number 12d² a block." },
      { q: "Your chat is longer than the context window. The model…", opts: ["reads it more slowly, but reads all of it", "sees only the part that is kept", "raises its temperature", "makes its window bigger"], ans: 1, why: "What does not fit is dropped or shortened by the program round it." }
    ]
  });

  K.add({ tasks: {
    "PB3.4-params": { lesson: "PB3.4", title: "Count the parameters", tier: "warm-up", minutes: 12, concepts: ["lm-block"], requires: ["py-fstring"],
      statement: ["Read four whole numbers from one line: the vocabulary size V, the window, the vector length d and the number of blocks.", "For this lesson's model, print the parameters outside the blocks (token table, position table, output matrix), those in one block, and the total, each on its own line with commas between thousands. A block has four d × d matrices, one d × 4d and one 4d × d."],
      starter: "V, window, d, layers = map(int, input().split())\n",
      examples: [{ stdin: "50 32 64 3", out: "8,448\n49,152\n155,904" }],
      hidden: [{ stdin: "10 8 16 0", out: "448\n3,072\n448" }, { stdin: "50000 2048 512 8", out: "52,248,576\n3,145,728\n77,414,400" }],
      hints: ["Each table's size is its rows times its columns: V * d, window * d and d * V.", "4 * d * d for attention, and 2 * d * 4 * d for feed-forward.", "f\"{n:,}\" writes the commas."],
      answer: P`
V, window, d, layers = map(int, input().split())
outside = V * d + window * d + d * V
block = 4 * d * d + 2 * d * 4 * d
print(f"{outside:,}")
print(f"{block:,}")
print(f"{outside + layers * block:,}")` },
    "PB3.4-loss": { lesson: "PB3.4", title: "How surprised?", tier: "core", minutes: 22, concepts: ["lm-loss"], requires: ["np-array"],
      statement: ["The first line is a text as token ids. Then comes one line of logits for every token but the last: what the model said after reading that far.", "Print the mean cross-entropy of the tokens that really came next, then the loss of a uniform guess over the same vocabulary, each to three decimal places. Then print `better` if the model beats the guess, else `no better`."],
      starter: "import sys\n\nimport numpy as np\n\nids = np.array(input().split(), dtype=int)\nlogits = np.array([line.split() for line in sys.stdin], dtype=float)\n",
      examples: [{ stdin: "0 1 2\n0 3 0\n0 1 2", out: "0.251\n1.099\nbetter" }],
      hidden: [{ stdin: "2 2 0 1\n0 0 4 0\n0 0 4 0\n4 0 0 0", out: "2.720\n1.386\nno better" }, { stdin: "1 0\n5 5", out: "0.693\n0.693\nno better" }, { stdin: "3 0 3\n900 0 0 899\n0 1 0 2.5", out: "0.320\n1.386\nbetter" }],
      hints: ["Row i of the logits is about token i + 1, so the targets are ids[1:].", "Softmax each row, taking the row's maximum away first so that 900 does not overflow.", "probs[np.arange(len(targets)), targets] picks one probability a row. The guess scores np.log of the number of columns."],
      answer: P`
import sys

import numpy as np

ids = np.array(input().split(), dtype=int)
logits = np.array([line.split() for line in sys.stdin], dtype=float)
targets = ids[1:]
e = np.exp(logits - logits.max(axis=1, keepdims=True))
probs = e / e.sum(axis=1, keepdims=True)
loss = -np.log(probs[np.arange(len(targets)), targets]).mean()
guess = np.log(logits.shape[1])
print(f"{loss:.3f}")
print(f"{guess:.3f}")
print("better" if loss < guess - 1e-9 else "no better")` },
    "PB3.4-sampler": { lesson: "PB3.4", title: "Pick the next token", tier: "stretch", minutes: 30, concepts: ["lm-sampling"], requires: ["np-vector"],
      statement: ["Line 1 is the logits, no two equal. Line 2 is a temperature and k. Line 3 is some random numbers from 0 up to 1, already drawn.", "Keep the k best logits, divide by the temperature and take the softmax. Print the probabilities to three decimal places.", "Then, for each random number u, pick the first token whose running total of probability is more than u, and print the picks on one line. A temperature of 0 means the best token always has probability 1."],
      starter: "import numpy as np\n\nlogits = np.array(input().split(), dtype=float)\ntemperature, k = input().split()\ndraws = [float(u) for u in input().split()]\n",
      examples: [{ stdin: "2 1 0 -1\n1 2\n0.1 0.7 0.8", out: "0.731 0.269 0.000 0.000\n0 0 1" }],
      hidden: [{ stdin: "0 3 1\n0.5 3\n0 0.02 0.99", out: "0.002 0.980 0.018\n0 1 2" }, { stdin: "1 5 2 4\n0 3\n0.2 0.9", out: "0.000 1.000 0.000 0.000\n1 1" }, { stdin: "1 2 3\n4 1\n0.5", out: "0.000 0.000 1.000\n2" }],
      hints: ["np.sort(logits)[-int(k)] is the smallest logit that stays; np.where turns the rest into -np.inf.", "Deal with temperature 0 first: zeros, with a 1 at logits.argmax().", "np.cumsum(probs) is the running total, and (totals > u).argmax() is the first place where it is more than u."],
      answer: P`
import numpy as np

logits = np.array(input().split(), dtype=float)
temperature, k = input().split()
draws = [float(u) for u in input().split()]
temperature, k = float(temperature), int(k)

if temperature == 0:
    probs = np.zeros(logits.size)
    probs[logits.argmax()] = 1
else:
    kept = np.where(logits >= np.sort(logits)[-k], logits, -np.inf) / temperature
    e = np.exp(kept - kept.max())
    probs = e / e.sum()
print(" ".join(f"{p:.3f}" for p in probs))
totals = np.cumsum(probs)
print(" ".join(str((totals > u).argmax()) for u in draws))` }
  }, cards: {
    "pb34-size": { lesson: "PB3.4", kind: "write", concepts: ["lm-block"], vary: function (r) {
      function f(d, n) { return String(12 * d * d * n); }
      var d = 8 * (1 + r(16)), n = 1 + r(8);
      return { prompt: "A block has four d × d matrices, one d × 4d and one 4d × d. Read d and the number of blocks from one line, and print how many weights the blocks have in all.", starter: "",
        cases: [{ stdin: d + " " + n, out: f(d, n) }, { stdin: "2 3", out: f(2, 3) }],
        answer: "d, layers = map(int, input().split())\nprint(layers * (4 * d * d + 2 * d * 4 * d))" }; } },
    "pb34-shapes": { lesson: "PB3.4", kind: "predict", concepts: ["lm-block"], vary: function (r) {
      var V = 10 * (2 + r(6)), T = 2 + r(6), d = 8 * (1 + r(3)), n = 1 + r(3);
      return { prompt: "`gpt.py` holds this lesson's model. What does this print?", fs: GPT, src: "import numpy as np\n\nfrom gpt import forward, make\n\nmodel = make(V=" + V + ", window=8, d=" + d + ", layers=" + n + ")\nids = np.arange(" + T + ")\nprint(model[\"tok\"][ids].shape)\nprint(forward(ids, model).shape)", why: "The blocks keep (T, d); the output matrix turns d numbers into one score for each of the V tokens." }; } },
    "pb34-shift": { lesson: "PB3.4", kind: "predict", concepts: ["lm-loss"], vary: function (r) {
      var w = pick(r, ["token", "learn", "model", "python", "layer", "attend"]), i = 1 + r(3);
      return { prompt: "What does this print?", src: "text = \"" + w + "\"\ninputs, targets = text[:-1], text[1:]\nprint(inputs[:" + i + "], targets[" + (i - 1) + "])\nprint(len(inputs))", why: "The target at each place is the character after the input there." }; } },
    "pb34-surprise": { lesson: "PB3.4", kind: "write", concepts: ["lm-loss"], vary: function (r) {
      function f(ps) { return (-ps.reduce(function (a, p) { return a + Math.log(p); }, 0) / ps.length).toFixed(2); }
      function clear(ps) { var x = -ps.reduce(function (a, p) { return a + Math.log(p); }, 0) / ps.length * 100; return Math.abs(x % 1 - 0.5) > 0.02; }
      var ps;
      do { ps = some(r, 3, 1, 19).map(function (n) { return n * 5 / 100; }); } while (!clear(ps));
      return { prompt: "A line holds the probability a model gave to each token that really came next. Print its loss, the mean of −ln p, to two decimal places.", starter: "import numpy as np\n",
        cases: [{ stdin: ps.join(" "), out: f(ps) }, { stdin: "0.5 0.25", out: f([0.5, 0.25]) }],
        answer: "import numpy as np\n\np = np.array(input().split(), dtype=float)\nprint(f\"{-np.log(p).mean():.2f}\")" }; } },
    "pb34-temp": { lesson: "PB3.4", kind: "predict", concepts: ["lm-sampling"], vary: function (r) {
      var t = pick(r, ["0.1", "0.2", "5.0", "10.0"]), a = 1 + r(3), low = +t < 1;
      return { prompt: "What does this print?", src: "import numpy as np\n\n\ndef best(logits, temperature):\n    e = np.exp(logits / temperature)\n    return (e / e.sum()).max()\n\n\nlogits = np.array([" + a + ".0, 0.0, -1.0])\nprint(bool(best(logits, " + t + ") > best(logits, 1.0)))", why: low ? "A low temperature stretches the gaps, so the best token gains." : "A high temperature shrinks the gaps, so the best token loses some of its lead." }; } },
    "pb34-topk": { lesson: "PB3.4", kind: "write", concepts: ["lm-sampling"], vary: function (r) {
      var k = 2 + r(2);
      function f(xs) { var cut = xs.slice().sort(function (a, b) { return b - a; })[k - 1]; return xs.map(function (x, i) { return x >= cut ? i : -1; }).filter(function (i) { return i >= 0; }).join(" "); }
      var xs = []; while (xs.length < 5) { var v = r(30) - 10; if (xs.indexOf(v) < 0) xs.push(v); }
      return { prompt: "Read a line of logits, no two equal. Print the ids of the " + k + " largest, in order of id, split by spaces.", starter: "import numpy as np\n",
        cases: [{ stdin: xs.join(" "), out: f(xs) }, { stdin: "9 1 8 2 7", out: f([9, 1, 8, 2, 7]) }],
        answer: "import numpy as np\n\nlogits = np.array(input().split(), dtype=float)\nkept = np.where(logits >= np.sort(logits)[-" + k + "])[0]\nprint(\" \".join(str(i) for i in kept))" }; } }
  } });

  /* ================================================================
     PB3.5 Project: a character-level mini-GPT
     ================================================================ */
  K.add({ concepts: {
    "lm-bigram": { name: "The bigram model", lesson: "PB3.5", about: "guess from the one character before" },
    "lm-judge": { name: "Judging a language model", lesson: "PB3.5", about: "a baseline, held-out text, and samples" }
  } });

  /* written for this lesson; the PyTorch run below was trained on it */
  var LIGHT = { "lighthouse.txt": P`
the lighthouse stood on a black rock at the end of the bay. a woman called mara kept the light, and a grey cat kept mara. every night she climbed the long stair with a can of oil, and every night the cat climbed behind her.

the light was old. it turned on a wheel, and the wheel was turned by a weight on a rope. when the weight came down to the floor, the light stopped. so mara had to wind the rope again before the weight came down. she did it at nine, at midnight and at three.

"why do you never sleep?" asked the boy who brought the bread.

"because the ships never sleep," said mara. "when the ships sleep, i will sleep."

the boy looked at the sea. there were no ships. there was only the wind and the grey water, and a line of white where the water broke on the rocks.

one night in winter the wind came from the north. it shook the windows and it threw the sea against the door. mara climbed the stair with the oil, and the cat climbed behind her. at nine she wound the rope. at midnight she wound the rope. then she sat down on the top step to rest, and the wind sang in the glass, and mara slept.

the weight came down and down. the wheel turned slower and slower. the cat sat by the light and watched the weight. when it was near the floor, the cat put a paw on the hand of the woman. she did not wake. the cat put a paw on her face. she did not wake. so the cat bit her on the ear.

mara woke with a shout. the light was still. out on the black water there was another light, a small one, and it was coming to the rocks. she ran to the rope and she wound it, and the wheel began to turn, and the long white light went out over the sea.

the small light stopped. it waited. then it turned, and it went away from the rocks, and it came round the end of the bay to the harbour.

in the morning the boy came with the bread, and behind him came a man in a wet coat. "i had a ship full of oranges," said the man, "and a crew of six, and i could not see the rocks. then i saw the light. i came to thank the keeper."

"the keeper was asleep," said mara. "you must thank the cat."

the man looked at the cat. the cat looked at the man. then he went down to the ship, and he came back with a box of oranges for mara and a fish for the cat.

after that night there were two bowls on the table and two chairs by the light. mara wound the rope at nine and at midnight, and then she slept. the cat sat by the wheel and watched the weight. at three the cat put a paw on her hand, and mara woke, and she wound the rope again.

"do you never sleep?" the boy asked the cat.

the cat looked at the sea. there was a ship far out on the grey water, and there was a line of white behind it. the cat shut one eye, and kept the other eye on the light.

in the spring the boy asked if he could learn to keep the light. mara gave him the can of oil. he climbed the long stair, and the cat climbed behind him, and mara climbed behind the cat. she showed him the wheel and the rope and the weight. she showed him how to clean the glass and how to read the wind.

"what do i do if i fall asleep?" asked the boy.

"you will not fall asleep for long," said mara, and she put a hand to her ear.

so the boy wound the rope at nine, and mara wound it at midnight, and the cat watched the weight until the morning came up white over the sea. the ships went by with oranges and bread and oil, and not one of them came near the rocks.
` + "\n" };
  /* what that run printed: the source of samples.txt and the output block */
  var LOG = "29 characters, 3071 to train on, 342 held out\n" + 
    "107,933 parameters\n" + 
    "step 0: train 3.50, held-out 3.51\n" + 
    "    tvwswuukvue\"fe?bi?mw.?.dre y, eb,c.s ?w\"k.cwh.\"lcripshm\"au.l e fggnieivd?g ,ac ,v.,vae?dvas sboxt,vasrrgwwkdcuwfv,vwvffc.\n" + 
    "step 50: train 1.99, held-out 2.13\n" + 
    "    t as tuke e an wit wand ca s slboclinin h. whe ler be matund t mag ithed w athe ara and ops she ththernd whe be he we frn\n" + 
    "step 200: train 1.23, held-out 1.69\n" + 
    "    the weighter whee ma bournd the was. it hack hayoull the wer. of growithe shan the was and i box the rope wocks aind f th\n" + 
    "step 500: train 0.21, held-out 2.29\n" + 
    "    the weight. at threw on the sea.  mat tokee rope and sleep, the and the came back wet the cat. then ship fulleep acked of\n" + 
    "step 1000: train 0.13, held-out 2.91\n" + 
    "    the weight came down. she did it at nine, at midnight three.  \"why do you never sleep?\" asked the boy who brought the bre";
  var SAMPLES = Object.assign({ "samples.txt": LOG.split("\n").filter(function (l) { return /^ {4}/.test(l); }).map(function (l) { return l.trim(); }).join("\n") + "\n" }, LIGHT);

  K.lesson("PB3.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "You have every part of a language model. This project puts them together and trains one.",
        "It reads and writes single **characters**: a tiny vocabulary and nothing to download.",
        "The plan: a baseline that knows nothing, then the simplest model that learns, then a small transformer. Each has to beat the one before, on text it has not seen."
      ] },
      page("Core idea"),
      run("text", "the training text, a short story written for this lesson", P`
from pathlib import Path

import numpy as np

text = Path("lighthouse.txt").read_text(encoding="utf-8")
vocab = sorted(set(text))
cut = int(0.9 * len(text))
print(text[:122])
print(len(text), "characters,", len(vocab), "different")
print(cut, "to train on,", len(text) - cut, "held out")
print(f"knowing nothing: loss {np.log(len(vocab)):.2f}")`, "", LIGHT),
      { ul: [ "The last tenth is held back, as in PB1.1. A text is split at a point, not shuffled: neighbouring characters belong together.", "A uniform guess over V characters scores **ln V**. That is the number to beat." ] },
      { h: "Step 1: a bigram model" },
      { ul: [ "It guesses the next character from the one before, and nothing else. Its whole memory is a V × V table of counts." ] },
      run("counts", "what follows each letter?", P`
from collections import Counter
from pathlib import Path

text = Path("lighthouse.txt").read_text(encoding="utf-8")
pairs = Counter(zip(text, text[1:]))
for first in "tw.":
    after = Counter({b: n for (a, b), n in pairs.items() if a == first})
    print(repr(first), after.most_common(4))`, "", LIGHT),
      run("bigram", "counts to probabilities to loss", P`
from pathlib import Path

import numpy as np

text = Path("lighthouse.txt").read_text(encoding="utf-8")
vocab = sorted(set(text))
V = len(vocab)
ids = np.array([vocab.index(ch) for ch in text])
cut = int(0.9 * len(ids))
train, held = ids[:cut], ids[cut:]

counts = np.ones((V, V))                      # start at 1: nothing is impossible
np.add.at(counts, (train[:-1], train[1:]), 1)
probs = counts / counts.sum(axis=1, keepdims=True)


def loss(data):
    return -np.log(probs[data[:-1], data[1:]]).mean()


print(f"uniform  {np.log(V):.2f}")
print(f"train    {loss(train):.2f}")
print(f"held out {loss(held):.2f}")`, "", LIGHT),
      { ul: [ "It beats the uniform guess clearly, on the held-out text as well. It has learnt something real about English spelling." ] },
      page("Rules"),
      { ul: [
        "Always give a loss **beside a baseline**. 2.19 means nothing alone; against 3.37 it does.",
        "Judge on the **held-out** text. The training loss only says how well it knows its own book.",
        "Compare models on the same text with the same characters.",
        "Read the samples too, and check whether they are **copied**."
      ] },
      page("Variations"),
      { h: "Let it write" },
      run("sample", "one character from the last one", P`
from pathlib import Path

import numpy as np

text = Path("lighthouse.txt").read_text(encoding="utf-8").replace("\n", " ")
vocab = sorted(set(text))
V = len(vocab)
ids = np.array([vocab.index(ch) for ch in text])
counts = np.zeros((V, V))
np.add.at(counts, (ids[:-1], ids[1:]), 1)

rng = np.random.default_rng(0)
now = vocab.index("t")
written = "t"
for _ in range(100):
    now = rng.choice(V, p=counts[now] / counts[now].sum())
    written += vocab[now]
print(written)`, "", LIGHT),
      { ul: [ "The pairs of letters are believable. The words are not: it forgets everything but one character." ] },
      { h: "The same model, by gradient descent" },
      run("descent", "a table of logits, all 0 to begin with", P`
from pathlib import Path

import numpy as np

text = Path("lighthouse.txt").read_text(encoding="utf-8")
vocab = sorted(set(text))
V = len(vocab)
ids = np.array([vocab.index(ch) for ch in text])
train = ids[:int(0.9 * len(ids))]
counts = np.zeros((V, V))
np.add.at(counts, (train[:-1], train[1:]), 1)
seen, N = counts.sum(axis=1, keepdims=True), counts.sum()

W = np.zeros((V, V))
for step in range(301):
    e = np.exp(W - W.max(axis=1, keepdims=True))
    probs = e / e.sum(axis=1, keepdims=True)
    if step in (0, 10, 100, 300):
        print(f"step {step:>3}: loss {-(counts * np.log(probs)).sum() / N:.2f}")
    W -= 30 * (seen * probs - counts) / N`, "", LIGHT),
      { ul: [ "It starts at exactly ln V and walks down towards what the counts say.", "The gradient is *what it predicted* minus *what happened*, as for logistic regression.", "Counting is quicker for a bigram. But nobody can count their way to a transformer, and gradient descent works for both." ] },
      { h: "Would a longer memory help?" },
      run("context", "a table for every run of n characters", P`
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

text = Path("lighthouse.txt").read_text(encoding="utf-8")
V = len(set(text))
cut = int(0.9 * len(text))
train, held = text[:cut], text[cut:]
print("n  train  held out")
for n in range(6):
    after = defaultdict(Counter)
    for i in range(n, len(train)):
        after[train[i - n:i]][train[i]] += 1

    def loss(part):
        rows = [(after[part[i - n:i]], part[i]) for i in range(n, len(part))]
        return -np.mean([np.log((c[ch] + 0.1) / (c.total() + 0.1 * V)) for c, ch in rows])

    print(f"{n}  {loss(train):.2f}   {loss(held):.2f}")`, "", LIGHT),
      { ul: [ "Two characters of memory are much better than one.", "After that the held-out loss turns round and climbs. Most long runs were seen only once, so the table is a list of quotations: **overfitting**, from PB2.4.", "A transformer can use a long context without a row for every one: similar contexts share the same weights." ] },
      { h: "Step 2: the transformer, in PyTorch" },
      { ul: [ "This one runs on your own computer, not in the app. Save the story as `lighthouse.txt` beside it (print `text` in the first listing to copy it), or use any text of your own.", "It is PB3.4's model with the biases and layer-norm weights put back, trained by the loop from PB2.6." ] },
      py("mini_gpt.py", P`
import torch
import torch.nn.functional as F
from torch import nn

torch.manual_seed(0)
text = open("lighthouse.txt", encoding="utf-8").read()
vocab = sorted(set(text))
V, window, d, heads, layers = len(vocab), 64, 64, 4, 2
ids = torch.tensor([vocab.index(ch) for ch in text])
cut = int(0.9 * len(ids))
train, held = ids[:cut], ids[cut:]


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.norm1, self.norm2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.join = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.think = nn.Sequential(nn.Linear(d, 4 * d), nn.ReLU(), nn.Linear(4 * d, d))

    def forward(self, x):
        B, T, _ = x.shape
        q, k, v = (part.view(B, T, heads, d // heads).transpose(1, 2)
                   for part in self.qkv(self.norm1(x)).chunk(3, dim=-1))
        mixed = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        x = x + self.join(mixed.transpose(1, 2).reshape(B, T, d))
        return x + self.think(self.norm2(x))


class MiniGPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok, self.pos = nn.Embedding(V, d), nn.Embedding(window, d)
        self.blocks = nn.Sequential(*[Block() for _ in range(layers)])
        self.norm, self.out = nn.LayerNorm(d), nn.Linear(d, V)

    def forward(self, ids):
        x = self.tok(ids) + self.pos(torch.arange(ids.shape[1]))
        return self.out(self.norm(self.blocks(x)))


def loss_on(model, starts, data):
    x = torch.stack([data[i:i + window] for i in starts])
    y = torch.stack([data[i + 1:i + window + 1] for i in starts])
    return F.cross_entropy(model(x).reshape(-1, V), y.reshape(-1))


@torch.no_grad()
def report(model, step):
    a = loss_on(model, range(0, len(train) - window - 1, 7), train)
    b = loss_on(model, range(0, len(held) - window - 1, 7), held)
    rng = torch.Generator().manual_seed(1)
    out = [vocab.index("t")]
    for _ in range(120):
        logits = model(torch.tensor([out[-window:]]))[0, -1] / 0.8
        out.append(torch.multinomial(F.softmax(logits, dim=0), 1, generator=rng).item())
    print(f"step {step}: train {a:.2f}, held-out {b:.2f}")
    print("   ", "".join(vocab[i] for i in out).replace("\n", " "))


model = MiniGPT()
print(f"{V} characters, {len(train)} to train on, {len(held)} held out")
print(f"{sum(p.numel() for p in model.parameters()):,} parameters")
optimiser = torch.optim.AdamW(model.parameters(), lr=3e-3)
for step in range(1001):
    if step in (0, 50, 200, 500, 1000):
        report(model, step)
    starts = torch.randint(len(train) - window - 1, (32,))
    loss = loss_on(model, starts.tolist(), train)
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()`),
      { ul: [ "Each batch is 32 windows cut from random places. The targets are the same windows moved along by one." ] },
      run("batch", "what one batch looks like, in NumPy", P`
import numpy as np

text = "the cat sat by the light"
window = 6
rng = np.random.default_rng(0)
for start in rng.integers(0, len(text) - window, size=3):
    x = text[start:start + window]
    y = text[start + 1:start + window + 1]
    print(repr(x), "->", repr(y))`),
      out("what it printed: PyTorch 2.16, on a CPU, in about six seconds (line breaks shown as spaces)", LOG),
      { ul: [
        "**Step 0:** a little worse than the uniform 3.37, and no words at all.",
        "**Step 50:** spaces in about the right places. It is near the bigram model.",
        "**Step 200:** real words, and near misses such as `weighter` and `bournd`. The held-out loss is the lowest of the five.",
        "**Steps 500 and 1000:** the training loss is nearly 0 and the samples read well. The held-out loss is getting **worse**.",
        "Your figures may differ a little, on another computer or version."
      ] },
      page("Under the hood"),
      { h: "Did it learn to write, or learn the story?" },
      run("copied", "real words, and the longest piece taken straight from the story", P`
from pathlib import Path

story = Path("lighthouse.txt").read_text(encoding="utf-8").replace("\n", " ")
known = set(story.split())


def longest_copy(sample):
    best = ""
    for i in range(len(sample)):
        while sample[i:i + len(best) + 1] in story and i + len(best) < len(sample):
            best = sample[i:i + len(best) + 1]
    return best


samples = Path("samples.txt").read_text(encoding="utf-8").splitlines()
for step, sample in zip([0, 50, 200, 500, 1000], samples):
    words = sample.split()[:-1]
    real = sum(w in known for w in words)
    copy = longest_copy(sample)
    print(f"{step:>4}: {real} of {len(words)} words real, copied {len(copy)}: {copy!r}")`, "", SAMPLES),
      { ul: [ "By step 1000 it is mostly reciting. It has 107,933 weights and 3,071 characters to learn, so it can store the lot.", "That is why a good-looking sample proves little." ] },
      call("tip", "What it can and cannot do", [
        "**It can** spell common words, put spaces and full stops in likely places, and sound like the story.",
        "**It cannot** answer a question, follow an instruction, keep to a plot or know anything. No line of it has a meaning in mind.",
        "Held out, it is no better than the small table with n = 2 above: 1.69 at the best step printed, against 1.55. With so little text, the simple model is the honest choice.",
        "Large models are the same idea with vastly more text and weights, and then more training to follow instructions. Lack of text is what stops this one: give it a whole book and it has far more to learn before it can only memorise."
      ]),
      page("Pitfalls"),
      { h: "The wrong bracket closed — SyntaxError" },
      run("pit-bracket", "Python names the two that do not match", P`
import numpy as np

probs = np.full((3, 3), 1 / 3)
ids = np.array([0, 1, 2])
print(-np.log(probs[ids[:-1], ids[1:])).mean())`),
      { h: "Counting with += when pairs repeat" },
      run("pit-add", "it adds once for each different place; np.add.at adds every time", P`
import numpy as np

ids = np.array([0, 1, 0, 1, 0, 1])
wrong, right = np.zeros((2, 2)), np.zeros((2, 2))
wrong[ids[:-1], ids[1:]] += 1
np.add.at(right, (ids[:-1], ids[1:]), 1)
print(wrong[0, 1], right[0, 1])`),
      { h: "A pair never seen in training" },
      run("pit-inf", "ln 0 is −∞, and one is enough to spoil the mean", P`
import numpy as np

right = np.array([0.5, 0.4, 0.0])
with np.errstate(divide="ignore"):
    print(-np.log(right).mean())`),
      { h: "A prompt with a character it does not know — ValueError" },
      run("pit-unknown", "the story has no capital letters", P`
from pathlib import Path

vocab = sorted(set(Path("lighthouse.txt").read_text(encoding="utf-8")))
print(vocab.index("t"))
print(vocab.index("T"))`, "", LIGHT),
      { h: "Keeping the last model instead of the best" },
      run("pit-last", "the losses from the run above", P`
steps = [0, 50, 200, 500, 1000]
train = [3.50, 1.99, 1.23, 0.21, 0.13]
held = [3.51, 2.13, 1.69, 2.29, 2.91]
print("lowest training loss: step", steps[train.index(min(train))])
print("lowest held-out loss: step", steps[held.index(min(held))])`),
      page("Connections"),
      { ul: [ "**Back:** PB3.1 to PB3.4, all in one program. PB2.4 — overfitting. Maths: conditional probability, which is all a bigram table is.", "**Next:** PB3.6 — using a large model that somebody else has trained.", "**Later:** PB3.9 judges the answers of a model you did not train." ] },
      page("Good practice"),
      { ul: [ "Build the baseline first. It tells you what a good loss is, and finds mistakes in the data early.", "Check that a big model can overfit one small batch. If it cannot, the program is wrong.", "Train only on text you are allowed to use, and never on private messages: as you saw, it can recite them." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The bigram's loss* and *Let it write*.", "**Then, on your own computer:** try a longer text, `window = 16`, or one block instead of two. Change one thing at a time and write down the held-out loss." ] },
      page("Quick reference"),
      { table: { head: ["Model", "Train", "Held out"], rows: [
        ["uniform guess, ln 29", "3.37", "3.37"],
        ["bigram, add one", "2.05", "2.19"],
        ["table with n = 2", "1.28", "1.55"],
        ["mini-GPT, step 200", "1.23", "1.69"],
        ["mini-GPT, step 1000", "0.13", "2.91"]
      ] } },
      { table: { head: ["You want", "Write"], rows: [
        ["to count pairs", "`np.add.at(counts, (ids[:-1], ids[1:]), 1)`"],
        ["rows of probabilities", "`counts / counts.sum(axis=1, keepdims=True)`"],
        ["the loss", "`-np.log(probs[ids[:-1], ids[1:]]).mean()`"],
        ["the next character", "`rng.choice(V, p=probs[now])`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
from collections import Counter
text = "abracadabra"
pairs = Counter(zip(text, text[1:]))
print(pairs[("a", "b")], pairs[("b", "a")], pairs[("b", "r")])`, why: "ab comes twice, ba never, and br twice.", concepts: ["lm-bigram"] },
        { id: "p2", src: P`
import numpy as np
counts = np.array([[1.0, 3.0], [2.0, 2.0]])
print(counts / counts.sum(axis=1, keepdims=True))`, why: "Each row is divided by its own total.", concepts: ["lm-bigram"] },
        { id: "p3", src: P`
held = {100: 2.4, 200: 1.9, 300: 1.8, 400: 2.2}
print(min(held, key=held.get))`, why: "The best step is the one with the lowest held-out loss, not the last.", concepts: ["lm-judge"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that repeated pairs are all counted.", src: "import numpy as np\n\nids = np.array([0, 1, 0, 1])\ncounts = np.zeros((2, 2), dtype=int)\n@@(counts, (ids[:-1], ids[1:]), 1)\nprint(counts)", out: "[[0 2]\n [1 0]]", answer: "np.add.at", concepts: ["lm-bigram"] }
      ],
      bug: [ { id: "b1", q: "It should print the loss 0.693: every probability is one half.", src: "import numpy as np\n\nprobs = np.full((2, 2), 0.5)\nids = np.array([0, 1, 1, 0])\nprint(f\"{-np.log(probs[ids[:-1], ids[1:]].sum()):.3f}\")", out: "0.693", fixedText: "prints 0.693", why: "Take the log of each probability first, then the mean.", concepts: ["lm-judge"] } ]
    },
    flashcards: [
      ["What does a bigram model use to guess the next character?", "Only the one character before it."],
      ["What does a uniform guess over V characters score?", "ln V."],
      ["Why add 1 to every count?", "So that no pair has probability 0, whose loss is infinite."],
      ["Training loss falling, held-out loss rising: what is happening?", "Overfitting: it is memorising the training text."],
      ["Which step's weights do you keep?", "The one with the lowest held-out loss."],
      ["How do you check a sample for copying?", "Look for its longest piece that is also in the training text."],
      ["Why does `counts[a, b] += 1` miscount?", "With repeated pairs it adds only once; `np.add.at` adds every time."]
    ],
    quiz: [
      { q: "Held out, the mini-GPT was best at…", opts: ["step 200", "step 0", "step 1000, where its training loss was lowest", "step 500"], ans: 0, why: "After that it was learning the story by heart." },
      { q: "A model's loss is 2.9 with 20 characters in the vocabulary. ln 20 is 3.0. So it…", opts: ["is excellent", "has memorised the text", "cannot be judged without samples", "has learnt very little"], ans: 3, why: "It barely beats knowing nothing." },
      { q: "A table for every run of five characters does badly on new text because…", opts: ["it is too slow to use", "five is an odd number", "most of the runs it meets are new to it", "its training loss is too high for it to be of any use"], ans: 2, why: "It has no row to look in, and similar runs do not help it." },
      { q: "The sample at step 1000 reads well. What does that show?", opts: ["That it understands lighthouses and could explain how to keep one", "Little, until you check it is not copied", "That it will do well on new text", "That the learning rate was right"], ans: 1, why: "Most of it was word for word from the story." }
    ]
  });

  K.add({ tasks: {
    "PB3.5-bigram": { lesson: "PB3.5", title: "The bigram's loss", tier: "warm-up", minutes: 18, concepts: ["lm-bigram", "lm-judge"], requires: ["np-array"],
      statement: ["Line 1 is a training text and line 2 a held-out text. The vocabulary is every different character in the two together.", "Count the pairs in the training text, starting every count at 1, and turn each row into probabilities.", "Print the loss of a uniform guess, the bigram's loss on the training text and its loss on the held-out text, each to three decimal places on its own line."],
      starter: "import numpy as np\n\ntrain, held = input(), input()\nvocab = sorted(set(train + held))\n",
      examples: [{ stdin: "the cat sat on the mat\nthe hat", out: "2.303\n1.611\n1.781" }],
      hidden: [{ stdin: "abababab\nbaab", out: "0.693\n0.200\n0.732" }, { stdin: "aaaa\nab", out: "0.693\n0.223\n1.609" }, { stdin: "she sells sea shells\nshe sees eels", out: "1.792\n1.210\n1.601" }],
      hints: ["Turn a text into ids with vocab.index(ch) for each character.", "np.add.at(counts, (ids[:-1], ids[1:]), 1) counts every pair, repeats too. counts[...] += 1 does not.", "probs[ids[:-1], ids[1:]] is the probability it gave to each character that really came next. Take −ln, then the mean."],
      answer: P`
import numpy as np

train, held = input(), input()
vocab = sorted(set(train + held))
V = len(vocab)


def encode(text):
    return np.array([vocab.index(ch) for ch in text])


counts = np.ones((V, V))
ids = encode(train)
np.add.at(counts, (ids[:-1], ids[1:]), 1)
probs = counts / counts.sum(axis=1, keepdims=True)

print(f"{np.log(V):.3f}")
for text in (train, held):
    ids = encode(text)
    print(f"{-np.log(probs[ids[:-1], ids[1:]]).mean():.3f}")` },
    "PB3.5-write": { lesson: "PB3.5", title: "Let it write", tier: "core", minutes: 25, concepts: ["lm-bigram"], requires: ["np-vector"],
      statement: ["Line 1 is a text. Line 2 is a start character, how many characters to add, and a seed, split by spaces.", "Count which character follows which, with no added 1. Then write: begin with the start character and keep adding the next, drawn in proportion to its count.", "The vocabulary is the sorted set of characters. Make one `rng = np.random.default_rng(seed)`, and draw each id with `rng.choice(V, p=...)`. Stop early if the last character was never followed by anything. Print what was written."],
      starter: "import numpy as np\n\ntext = input()\nstart, n, seed = input().split()\nvocab = sorted(set(text))\nrng = np.random.default_rng(int(seed))\n",
      examples: [{ stdin: "the cat sat on the mat by the hat stand\nt 20 3", out: "t he by can ond" }],
      hidden: [{ stdin: "abcabcabc!\na 7 1", out: "abc!" }, { stdin: "xyz\nx 10 0", out: "xyz" }, { stdin: "to be or not to be that is the question\nq 25 5", out: "que io no tionoto or que t" }, { stdin: "ab\nb 5 2", out: "b" }],
      hints: ["Fill a V × V table: the row is the character, the column is the one after it.", "In the loop, take the row of the last character. If its total is 0, stop.", "row / row.sum() are the probabilities. The id you draw is the next row to look at."],
      answer: P`
import numpy as np

text = input()
start, n, seed = input().split()
vocab = sorted(set(text))
rng = np.random.default_rng(int(seed))

V = len(vocab)
ids = np.array([vocab.index(ch) for ch in text])
counts = np.zeros((V, V))
np.add.at(counts, (ids[:-1], ids[1:]), 1)

now = vocab.index(start)
written = start
for _ in range(int(n)):
    row = counts[now]
    if row.sum() == 0:
        break
    now = rng.choice(V, p=row / row.sum())
    written += vocab[now]
print(written)` }
  }, cards: {
    "pb35-follow": { lesson: "PB3.5", kind: "write", concepts: ["lm-bigram"], vary: function (r) {
      function f(t, c) { var o = {}, best = 0; for (var i = 0; i + 1 < t.length; i++) if (t[i] === c) { o[t[i + 1]] = (o[t[i + 1]] || 0) + 1; best = Math.max(best, o[t[i + 1]]); } var tot = Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); return best + " of " + tot; }
      var t = pick(r, ["she sells sea shells", "the cat sat on that mat", "peter piper picked a pepper", "a sailor went to sea to see"]), cs = t.slice(0, -1).split("").filter(function (c) { return c !== " "; }), c = pick(r, cs);
      return { prompt: "Line 1 is a character and line 2 a text. Print how often its commonest follower comes after it, and how many times it is followed by anything, as `3 of 5`.", starter: "from collections import Counter\n",
        cases: [{ stdin: c + "\n" + t, out: f(t, c) }, { stdin: "a\nabacab", out: f("abacab", "a") }],
        answer: "from collections import Counter\n\nfirst, text = input(), input()\nafter = Counter(b for a, b in zip(text, text[1:]) if a == first)\nprint(max(after.values()), \"of\", after.total())" }; } },
    "pb35-table": { lesson: "PB3.5", kind: "predict", concepts: ["lm-bigram"], vary: function (r) {
      var ids = some(r, 5 + r(3), 0, 2);
      return { prompt: "What does this print?", src: "import numpy as np\n\nids = np.array([" + ids.join(", ") + "])\ncounts = np.zeros((3, 3), dtype=int)\nnp.add.at(counts, (ids[:-1], ids[1:]), 1)\nprint(counts)", why: "Row a, column b counts how often b came straight after a." }; } },
    "pb35-best": { lesson: "PB3.5", kind: "write", concepts: ["lm-judge"], vary: function (r) {
      var V = 20 + r(60), lg = Math.log(V), k = 1 + r(3), rows = [], h = [];
      for (var i = 0; i < 5; i++) { h.push((lg - 1.5 + Math.abs(i - k) * (0.2 + r(5) / 100)).toFixed(2)); rows.push(i * 100 + " " + (lg - 0.6 * i).toFixed(2) + " " + h[i]); }
      return { prompt: "Line 1 is the size of the vocabulary. Each later line is a step, its training loss and its held-out loss. Print the step whose model you would keep, then `yes` if its held-out loss beats a uniform guess, else `no`.", starter: "import sys\n\nimport numpy as np\n",
        cases: [{ stdin: V + "\n" + rows.join("\n"), out: k * 100 + "\nyes" }, { stdin: "2\n10 0.60 0.95\n20 0.10 1.40", out: "10\nno" }],
        answer: "import sys\n\nimport numpy as np\n\nV = int(input())\nrows = [line.split() for line in sys.stdin]\nstep, _, held = min(rows, key=lambda row: float(row[2]))\nprint(step)\nprint(\"yes\" if float(held) < np.log(V) else \"no\")" }; } }
  } });
})();

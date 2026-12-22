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
      { ul: [ "`slow` was never in the training text, yet it is only two tokens.", "`new` falls back to letters. Nothing is unreadable, as long as every character is in the vocabulary." ] },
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
        "The **dot product** multiplies matching numbers and adds them up. It is large when two vectors point the same way, and also when they are simply long.",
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
      ["Why not rank by dot product alone?", "A long vector scores high whatever its direction."],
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
})();

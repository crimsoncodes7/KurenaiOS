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
})();

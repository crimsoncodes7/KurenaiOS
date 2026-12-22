/* Kurenai OS — data/content/code-pb3b.js
   Code · the machine-learning track, part PB3 "Language models", lessons
   PB3.6–PB3.9 (docs/python-plan.md, "The machine-learning track").

   Nothing here calls a network. A model.py in fs stands in for a language
   model: fixed rules in plain Python, and the lessons say so. The three real
   calls are {code} blocks written from each provider's documentation as read
   on 22 December 2026; they were not run, so no output is shown for them.
   The messages, the notes and the test questions are made up.              */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var P = function (s) { return String.raw(s).replace(/^\n/, "").replace(/\s+$/, ""); };
  function run(id, cap, src, stdin, fs) { var r = { id: id, cap: cap, src: src, stdin: stdin || "" }; if (fs) r.fs = fs; return { run: r }; }
  function page(t) { return { page: t }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function py(cap, src) { return { code: { lang: "python", cap: cap, src: src } }; }
  function pick(r, list) { return list[r(list.length)]; }
  function some(r, n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(lo + r(hi - lo + 1)); return o; }

  /* ================================================================
     PB3.6 Calling a model well
     ================================================================ */
  K.add({ concepts: {
    "lm-prompt": { name: "Messages and prompts", lesson: "PB3.6", about: "roles, instructions, examples" },
    "lm-cost": { name: "Tokens, context and cost", lesson: "PB3.6", about: "what fits, and what it costs" },
    "lm-retry": { name: "Timeouts and retries", lesson: "PB3.6", about: "try again, but not at once, and not for ever" }
  } });

  var DESK = { "model.py": P`
"""A stand-in for a language model: fixed rules, no learning, no network."""
import re
from dataclasses import dataclass

WINDOW = 120            # tokens: tiny, so that you can reach it
TOPICS = {"printer": "fault", "screen": "fault", "broken": "fault",
          "renew": "loan", "borrow": "loan", "late": "loan"}


class Busy(Exception):
    """The service is overloaded. The same request may work later."""


class BadRequest(Exception):
    """The request itself is wrong. Sending it again is no use."""


@dataclass
class Reply:
    text: str
    tokens_in: int
    tokens_out: int
    stop: str           # "end", or "length" if it was cut off


def pieces(text):
    """Words and punctuation marks. A real tokeniser cuts differently."""
    return re.findall(r"\s*(?:\w+|[^\w\s])", text)


def answer(messages):
    rules = " ".join(m["content"] for m in messages if m["role"] == "system").lower()
    said = " ".join(m["content"] for m in messages if m["role"] == "user").lower()
    examples = any(m["role"] == "assistant" for m in messages)
    asked = messages[-1]["content"].lower()
    if "which book" in asked:
        told = re.findall(r"my book is (\w+)", said)
        return f"Your book is {told[-1].title()}." if told else "I do not know your book."
    topic = next((TOPICS[word] for word in TOPICS if word in asked), None)
    if "one word" not in rules:
        about = {"loan": "borrowing", "fault": "something broken"}.get(topic, "the library")
        return f"Thanks! It sounds as if this message is about {about}."
    label = topic or ("other" if "other" in rules else "loan")
    return label if examples else label.capitalize() + "."


def complete(messages, max_tokens=50):
    if not messages or messages[-1]["role"] != "user":
        raise BadRequest("the last message must be from the user")
    tokens_in = sum(len(pieces(m["content"])) for m in messages)
    if tokens_in > WINDOW:
        raise BadRequest(f"{tokens_in} tokens do not fit in {WINDOW}")
    out = pieces(answer(messages))
    stop = "length" if len(out) > max_tokens else "end"
    out = out[:max_tokens]
    return Reply("".join(out), tokens_in, len(out), stop)
` + "\n" };

  K.lesson("PB3.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A finished model usually runs on somebody else's computer. Your program sends it text over the network, and text comes back.",
        "That call is unlike any function you have written. It can be slow, it can fail, it costs money, and its answer may be wrong.",
        "This lesson makes the call well: say clearly what you want, know what it costs, and be ready for a bad answer or none."
      ] },
      call("note", "The model here is a stand-in", [
        "Programs in the app cannot use the network. So `model.py` is a **stand-in**: about 60 lines of plain Python with fixed rules. It understands nothing.",
        "It is built to show each idea in this lesson. A real model is far more able, and far less predictable.",
        "The job: sort made-up messages to a library desk into `loan`, `fault` or `other`."
      ]),
      page("Core idea"),
      run("call", "a list of messages goes in, a reply comes out", P`
from model import complete

messages = [
    {"role": "system", "content": "Sort the message. Answer with one word: loan, fault or other."},
    {"role": "user", "content": "Can I renew this?"},
]
reply = complete(messages)
print(reply.text)
print(reply.tokens_in, "tokens in,", reply.tokens_out, "out, stopped at:", reply.stop)`, "", DESK),
      { ul: [
        "A **prompt** is all the text the model is given. It is sent as a list of messages, each with a **role**.",
        "**system**: your instructions for the whole job. **user**: what the person asks. **assistant**: what the model said before.",
        "The names vary a little from one service to another. The idea does not."
      ] },
      run("vague", "the same question, with a vague instruction", P`
from model import complete

for system in ["Sort the message.",
               "Sort the message. Answer with one word: loan, fault or other."]:
    messages = [{"role": "system", "content": system},
                {"role": "user", "content": "Can I renew this?"}]
    print(repr(complete(messages).text))`, "", DESK),
      { ul: [ "The first prompt never said what an answer looks like, so the reply is a chat that no program can use." ] },
      run("examples", "show it an answer, as if it had already given one", P`
from model import complete

system = {"role": "system", "content": "Sort the message. Answer with one word: loan, fault or other."}
example = [{"role": "user", "content": "The door is broken."},
           {"role": "assistant", "content": "fault"}]
question = {"role": "user", "content": "Can I renew this?"}

print(repr(complete([system, question]).text))
print(repr(complete([system, *example, question]).text))`, "", DESK),
      { ul: [ "Made-up turns that show the answer you want are called **examples**, or a **few-shot** prompt.", "They fix the form better than a description does: here, no capital letter and no full stop." ] },
      page("Rules"),
      { ul: [
        "Say the task, the form of the answer, and the list of allowed answers.",
        "Say what to do when nothing fits. Without `other`, a model is pushed into a guess.",
        "Keep your instructions in the system message, and the person's text in the user message.",
        "**The model remembers nothing between calls.** A chat works because the whole conversation is sent again each time."
      ] },
      run("memory", "it only knows what this call contains", P`
from model import complete

first = {"role": "user", "content": "My book is Emma."}
second = {"role": "user", "content": "Which book is mine?"}
print(complete([second]).text)
print(complete([first, {"role": "assistant", "content": "Noted."}, second]).text)`, "", DESK),
      page("Variations"),
      { h: "What it costs" },
      { ul: [ "Services charge by the **token** (PB3.1), and quote a price for each million. Output tokens usually cost more than input tokens.", "The prices below are made up. Real ones change often: read the provider's price page on the day." ] },
      run("cost", "the cost of one call, and of many", P`
PRICE_IN, PRICE_OUT = 2.00, 10.00       # made-up pounds per million tokens


def cost(tokens_in, tokens_out):
    return (tokens_in * PRICE_IN + tokens_out * PRICE_OUT) / 1_000_000


one = cost(1_200, 300)
print(f"one call:     {one:.4f}")
print(f"10,000 calls: {one * 10_000:.2f}")`),
      run("growth", "a chat sends its whole past, so each turn costs more", P`
SYSTEM, QUESTION, ANSWER = 200, 50, 100     # tokens

past, total = 0, 0
for turn in range(1, 21):
    sent = SYSTEM + past + QUESTION
    total += sent
    past += QUESTION + ANSWER
    if turn in (1, 10, 20):
        print(f"turn {turn:2}: sends {sent:5}, {total:6} so far")`),
      { ul: [ "The questions are 1,000 tokens in all, yet 33,500 were sent. The total grows with the square of the number of turns." ] },
      { h: "What fits" },
      { ul: [ "The **context window** is the most tokens a model can take in one call. On most services, the prompt and the answer share it.", "When a chat outgrows it, something must go. The simplest choice is the oldest turns, but never the system message." ] },
      run("trim", "keep the system message and the newest turns that fit", P`
def trim(messages, limit, size):
    system, turns = messages[0], messages[1:]
    left = limit - size(system)
    kept = []
    for message in reversed(turns):
        if size(message) > left:
            break
        left -= size(message)
        kept.append(message)
    return [system] + kept[::-1]


chat = ["S" * 20, "a" * 30, "b" * 40, "c" * 10, "d" * 15]     # one letter, one token
print([m[0] + str(len(m)) for m in trim(chat, 90, len)])`),
      { h: "An answer cut short" },
      run("cutoff", "a limit on the answer cuts it off; it does not make it brief", P`
from model import complete

messages = [{"role": "user", "content": "The printer is stuck."}]
for limit in (50, 6):
    reply = complete(messages, max_tokens=limit)
    print(reply.stop, "|", reply.text)`, "", DESK),
      { ul: [ "The limit protects your bill. Look at why the reply stopped before you use it.", "To get a short answer, ask for one." ] },
      { h: "Temperature" },
      run("temperature", "the same three scores at three temperatures", P`
import numpy as np

scores = np.array([2.0, 1.0, 0.0])          # loan, fault, other
for t in (0.2, 1.0, 2.0):
    e = np.exp(scores / t)
    print(t, np.round(e / e.sum(), 2))`),
      { ul: [
        "PB3.4 divided the scores by a temperature before picking a token. Many services let you send that number.",
        "Low suits sorting and extracting. Higher gives more variety, for ideas or stories.",
        "Even at 0, a real service may not answer the same way twice. And some newer models do not take a temperature at all."
      ] },
      { h: "Never trust the reply" },
      run("check", "code decides whether an answer is usable", P`
from model import complete

ALLOWED = {"loan", "fault", "other"}
SYSTEM = "Sort the message. Answer with one word: loan, fault or other."


def sort(text, system=SYSTEM):
    reply = complete([{"role": "system", "content": system},
                      {"role": "user", "content": text}])
    label = reply.text.strip().rstrip(".").lower()
    return label if reply.stop == "end" and label in ALLOWED else None


print(sort("Can I renew this?"))
print(sort("Can I renew this?", system="Sort the message."))
print(sort("The screen says my book is late."))`, "", DESK),
      { ul: [ "`None` means that a person must sort it. A label the code does not know never gets further.", "But look at the last one. It is about a loan, and the stand-in says `fault`: a **wrong answer in the right form**. No check of the form can find that. PB3.9 measures it." ] },
      { h: "When the call fails" },
      { ul: [
        "Set a **timeout**: the longest you will wait. Without one, your program can hang.",
        "Try again after a fault that may pass: a timeout, a busy service, a rate limit (too many requests).",
        "Do not try again after a fault in the request: a wrong key, or a prompt that is too long.",
        "Wait longer each time, 1 s, 2 s, 4 s. That is **exponential back-off**. A random part, called **jitter**, stops many programs from all returning at the same moment."
      ] },
      run("retry", "it prints each wait; a real program would sleep", P`
import random

from model import BadRequest, Busy

script = iter([Busy("overloaded"), TimeoutError("no answer in 20 s"), "loan"])


def service():
    """Fails twice, then answers."""
    result = next(script)
    if isinstance(result, Exception):
        raise result
    return result


def ask(call, tries=4, longest=30):
    rng = random.Random(0)
    for attempt in range(tries):
        try:
            return call()
        except (Busy, TimeoutError) as error:
            if attempt == tries - 1:
                raise
            wait = min(longest, 2 ** attempt) * rng.uniform(0.5, 1)
            print(f"{type(error).__name__}: wait {wait:.2f} s")
            # time.sleep(wait)


print(ask(service))`, "", DESK),
      { ul: [ "`BadRequest` is not in the `except`, so it goes straight up to the caller.", "After the last try, `raise` passes the fault on. The caller must have a plan for no answer." ] },
      { h: "A real call" },
      py("one provider's library, on your own computer (not run here)", P`
import os

import anthropic

client = anthropic.Anthropic(
    api_key=os.environ["ANTHROPIC_API_KEY"],   # never write a key in the code
    timeout=20.0,
    max_retries=3,
)
try:
    message = client.messages.create(
        model=os.environ["MODEL_NAME"],        # from the provider's current list
        max_tokens=1024,
        system="Sort the message. Answer with one word: loan, fault or other.",
        messages=[{"role": "user", "content": "Can I renew this?"}],
    )
except anthropic.APIError as error:
    print("no answer:", type(error).__name__)
else:
    text = "".join(block.text for block in message.content if block.type == "text")
    print(text, message.stop_reason)
    print(message.usage.input_tokens, message.usage.output_tokens)`),
      { ul: [
        "This one is Anthropic's, and is here only as an example. Others have the same parts under other names. Here the system message is an argument of its own.",
        "The library does the timeout and the back-off for you. Know its settings before you write your own loop round it.",
        "It was written from the documentation of December 2026. Libraries, model names and prices all change, so read the current page first.",
        "It needs an account and a key, and each call costs money. Nothing in this course needs one."
      ] },
      page("Pitfalls"),
      { h: "A comma missing between messages — SyntaxError" },
      run("pit-comma", "two dictionaries side by side", P`
messages = [
    {"role": "system", "content": "Answer with one word."}
    {"role": "user", "content": "Can I renew this?"},
]
print(len(messages))`),
      { h: "The wrong name for a key — KeyError" },
      run("pit-key", "the text of a message is its content", P`
message = {"role": "user", "content": "Can I renew this?"}
print(message["text"])`),
      { h: "Sending a bad request again and again" },
      run("pit-bad", "it is too long now, and it will be too long next time", P`
from model import BadRequest, complete

long = [{"role": "user", "content": "late " * 200}]
for attempt in range(3):
    try:
        complete(long)
    except BadRequest as error:
        print("try", attempt + 1, "-", error)`, "", DESK),
      { h: "Comparing the raw reply" },
      run("pit-raw", "one capital and one full stop, and the test is false", P`
from model import complete

reply = complete([{"role": "system", "content": "Answer with one word: loan or fault."},
                  {"role": "user", "content": "Can I renew this?"}])
print(repr(reply.text), reply.text == "loan")
print(reply.text.strip().rstrip(".").lower() == "loan")`, "", DESK),
      { h: "No way out offered" },
      run("pit-other", "without \"other\", it gives an answer anyway", P`
from model import complete

for system in ["Answer with one word: loan or fault.",
               "Answer with one word: loan, fault or other."]:
    print(complete([{"role": "system", "content": system},
                    {"role": "user", "content": "Is the café open?"}]).text)`, "", DESK),
      page("Connections"),
      { ul: [ "**Back:** PB3.1 counts tokens, PB3.4 explains the window and the temperature, PY2.1 catches exactly what you expect.", "Computer Science: a call over a network, client and server. Maths: the growing chat is the sum of an arithmetic series.", "**Next:** PB3.7 asks for an answer your code can read." ] },
      page("Good practice"),
      { ul: [ "Keep prompts in one place, with a version. A changed word is a changed program.", "Log the tokens and the stop reason of every call.", "Set a spending limit with the provider before you write a loop.", "Keep the key in an environment variable, never in the code or in Git." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *What will the chat cost?*, *Sort the desk's messages* and *Try again, politely*." ] },
      page("Quick reference"),
      { table: { head: ["You want", "Do"], rows: [
        ["instructions for the whole job", "a `system` message"],
        ["a fixed form of answer", "say it, list the choices, show an example"],
        ["a chat that remembers", "send every earlier message again"],
        ["the cost of a call", "`(tin * price_in + tout * price_out) / 1_000_000`"],
        ["to know if it was cut off", "read the stop reason"],
        ["the wait before try n (from 0)", "`min(longest, 2 ** n)`, with jitter"],
        ["to retry", "timeout, busy, rate limit"],
        ["not to retry", "wrong key, bad request, too long"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: P`
tokens_in, tokens_out = 500_000, 100_000
price_in, price_out = 2, 10
print((tokens_in * price_in + tokens_out * price_out) / 1_000_000)`, why: "Half a million at 2 is 1.0, and a tenth of a million at 10 is 1.0.", concepts: ["lm-cost"] },
        { id: "p2", src: P`
print([min(10, 2 ** n) for n in range(6)])`, why: "The wait doubles until it meets the limit of 10.", concepts: ["lm-retry"] },
        { id: "p3", src: P`
system = {"role": "system", "content": "Answer with one word."}
examples = [("It is broken.", "fault"), ("Can I renew it?", "loan")]
messages = [system]
for text, label in examples:
    messages.append({"role": "user", "content": text})
    messages.append({"role": "assistant", "content": label})
messages.append({"role": "user", "content": "Is it late?"})
print(len(messages), messages[-2]["role"], messages[-1]["role"])`, why: "One system message, two for each example, and the question last, from the user.", concepts: ["lm-prompt"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the model sees what it said earlier.", src: "history = [{\"role\": \"user\", \"content\": \"Hello\"}]\nreply = \"Good morning.\"\nhistory.append({\"role\": \"@@\", \"content\": reply})\nprint([m[\"role\"] for m in history])", out: "['user', 'assistant']", answer: "assistant", concepts: ["lm-prompt"] }
      ],
      bug: [ { id: "b1", q: "It should try three times at most, then print `gave up`. Here it tries once more than it says.", src: P`
def service():
    print("calling")
    raise TimeoutError


tries = 0
while True:
    try:
        service()
        break
    except TimeoutError:
        if tries == 3:
            print("gave up")
            break
        tries += 1`, out: "calling\ncalling\ncalling\ngave up", fixedText: "calls three times", why: "The try is counted after the test, so the test sees one too few. Count first, then compare.", concepts: ["lm-retry"] } ]
    },
    flashcards: [
      ["What are the three usual roles in a chat prompt?", "system (your instructions), user (the person), assistant (the model's own earlier answers)."],
      ["How does a chat remember what was said?", "It does not. Every call sends the whole conversation again."],
      ["What is a few-shot prompt?", "One that shows example questions with the answers you want."],
      ["What decides the cost of a call?", "The tokens in and the tokens out, each at its own price per million."],
      ["What is the context window?", "The most tokens a model can take in one call, usually with the answer included."],
      ["What is exponential back-off with jitter?", "Waiting twice as long after each failure, with a random part so that callers spread out."],
      ["Which failures should you not retry?", "Those in the request itself: a wrong key, a bad format, a prompt that is too long."]
    ],
    quiz: [
      { q: "A chat gets dearer with each turn because…", opts: ["the price of a token rises", "the model learns from it", "the earlier turns are sent again", "the temperature goes up"], ans: 2, why: "The model keeps nothing, so the past is part of every prompt." },
      { q: "The reply is `Loan.` and your code wants `loan`. The best first step is to…", opts: ["show an example of the exact answer, and still tidy and check the reply", "raise the temperature", "accept any reply that has the letters in it somewhere", "send the same prompt until it matches"], ans: 0, why: "Ask clearly, then check. Matching letters anywhere would accept \"not a loan\"." },
      { q: "Which failure is worth trying again?", opts: ["The key is wrong", "The prompt is too long", "A message has no role", "The service is busy"], ans: 3, why: "Only that one can pass without a change from you." },
      { q: "The stop reason says the limit was reached. The reply is…", opts: ["as short as you asked", "cut off", "free", "checked"], ans: 1, why: "The limit cuts the answer wherever it has got to." }
    ]
  });

  K.add({ tasks: {
    "PB3.6-cost": { lesson: "PB3.6", title: "What will the chat cost?", tier: "warm-up", minutes: 12, concepts: ["lm-cost"], requires: ["py-for"],
      statement: ["Line 1 has four whole numbers: the tokens in the system message, in each question, in each answer, and the number of turns.", "Line 2 has the price of a million input tokens and of a million output tokens, in pounds.", "Every call sends the system message, all the earlier questions and answers, and the new question. Print the total tokens in, the total tokens out, and the cost to four decimal places."],
      starter: "system, question, answer, turns = map(int, input().split())\nprice_in, price_out = map(float, input().split())\n",
      examples: [{ stdin: "200 50 100 2\n2 10", out: "650\n200\n0.0033" }],
      hidden: [{ stdin: "200 50 100 20\n2 10", out: "33500\n2000\n0.0870" }, { stdin: "0 10 10 1\n1 1", out: "10\n10\n0.0000" }, { stdin: "1000 100 400 50\n3 15", out: "667500\n20000\n2.3025" }, { stdin: "300 20 30 0\n5 5", out: "0\n0\n0.0000" }],
      hints: ["The first call sends system + question. The second also sends the first question and its answer.", "Keep a variable for the past, and add question + answer to it after each turn.", "The cost is (tokens_in * price_in + tokens_out * price_out) / 1_000_000."],
      answer: P`
system, question, answer, turns = map(int, input().split())
price_in, price_out = map(float, input().split())
past = tokens_in = tokens_out = 0
for _ in range(turns):
    tokens_in += system + past + question
    tokens_out += answer
    past += question + answer
print(tokens_in)
print(tokens_out)
print(f"{(tokens_in * price_in + tokens_out * price_out) / 1_000_000:.4f}")` },
    "PB3.6-sort": { lesson: "PB3.6", title: "Sort the desk's messages", tier: "core", minutes: 20, concepts: ["lm-prompt"], requires: ["py-def", "py-try"],
      statement: ["`model.py` is the stand-in from the lesson. Each line of input is one message to the desk.", "Send each message to `complete` in a call of its own, and print the label: `loan`, `fault` or `other`.", "Use the reply exactly as it comes. If it is not one of the three labels, or if `complete` raises `BadRequest`, print `ask a person`. Your prompt must be clear enough for the labels to come back right."],
      starter: "import sys\n\nfrom model import BadRequest, complete\n\nfor line in sys.stdin:\n    reply = complete([{\"role\": \"user\", \"content\": line.strip()}])\n    print(reply.text)\n",
      fs: DESK,
      examples: [{ stdin: "Can I renew this?\nThe printer is stuck.", out: "loan\nfault" }],
      hidden: [{ stdin: "Is the café open?\nMay I borrow two?", out: "other\nloan" }, { stdin: "late " .repeat(130).trim() + "\nThe lamp is broken.", out: "ask a person\nfault" }, { stdin: "Which book is mine?", out: "ask a person" }],
      hints: ["The system message must ask for one word and name all three labels.", "The reply is then \"Loan.\" with a capital and a full stop. Add an example pair, user then assistant, before the question.", "Put the call in a try, and compare reply.text with a set of the three labels."],
      answer: P`
import sys

from model import BadRequest, complete

LABELS = {"loan", "fault", "other"}
START = [
    {"role": "system", "content": "Sort the message. Answer with one word: loan, fault or other."},
    {"role": "user", "content": "The door is broken."},
    {"role": "assistant", "content": "fault"},
]


def sort(text):
    try:
        reply = complete(START + [{"role": "user", "content": text}])
    except BadRequest:
        return "ask a person"
    return reply.text if reply.text in LABELS else "ask a person"


for line in sys.stdin:
    print(sort(line.strip()))` },
    "PB3.6-retry": { lesson: "PB3.6", title: "Try again, politely", tier: "core", minutes: 20, concepts: ["lm-retry"], requires: ["py-for"],
      statement: ["Line 1 is the most tries allowed. Line 2 lists what the service does on each try: `ok`, `busy`, `timeout` or `bad`.", "After `busy` or `timeout`, print the try, the fault and the wait, as in the example. The waits are 1, 2, 4 and then 8 seconds, and never more than 8.", "On `ok`, print `answered on try N` and stop. On `bad`, print `stopped: bad request` and stop. If the last try allowed also fails, print `gave up after N tries` in place of its wait."],
      starter: "tries = int(input())\noutcomes = input().split()\n",
      examples: [{ stdin: "4\nbusy timeout ok", out: "try 1: busy, wait 1 s\ntry 2: timeout, wait 2 s\nanswered on try 3" }],
      hidden: [{ stdin: "3\nbusy busy busy ok", out: "try 1: busy, wait 1 s\ntry 2: busy, wait 2 s\ngave up after 3 tries" }, { stdin: "5\nbusy bad ok", out: "try 1: busy, wait 1 s\nstopped: bad request" }, { stdin: "7\nbusy busy busy timeout timeout timeout ok", out: "try 1: busy, wait 1 s\ntry 2: busy, wait 2 s\ntry 3: busy, wait 4 s\ntry 4: timeout, wait 8 s\ntry 5: timeout, wait 8 s\ntry 6: timeout, wait 8 s\nanswered on try 7" }, { stdin: "1\ntimeout ok", out: "gave up after 1 tries" }],
      hints: ["Go through the outcomes with enumerate, counting from 1.", "The wait after try n is min(8, 2 ** (n - 1)).", "Test for ok and bad first. Then, if n equals tries, give up; otherwise print the wait."],
      answer: P`
tries = int(input())
outcomes = input().split()
for n, outcome in enumerate(outcomes, start=1):
    if outcome == "ok":
        print(f"answered on try {n}")
        break
    if outcome == "bad":
        print("stopped: bad request")
        break
    if n == tries:
        print(f"gave up after {n} tries")
        break
    print(f"try {n}: {outcome}, wait {min(8, 2 ** (n - 1))} s")` }
  }, cards: {
    "pb36-roles": { lesson: "PB3.6", kind: "write", concepts: ["lm-prompt"], vary: function (r) {
      var sys = pick(r, ["Answer with one word.", "Name the subject.", "Reply in French.", "Say yes or no."]);
      var ex = [["Is ice cold?", "yes"], ["Is fire cold?", "no"], ["Two and two?", "four"], ["Capital of Italy?", "Rome"]], q = pick(r, ["Is snow warm?", "Three and one?", "Capital of Spain?"]);
      var i = r(4), a = ex[i], b = ex[(i + 1 + r(3)) % 4];
      function o(list) { return "system: " + sys + "\n" + list.map(function (e) { return "user: " + e[0] + "\nassistant: " + e[1] + "\n"; }).join("") + "user: " + q; }
      function inp(list) { return sys + "\n" + list.map(function (e) { return e[0] + " => " + e[1] + "\n"; }).join("") + q; }
      return { prompt: "Line 1 is the system message. Lines with ` => ` are examples: a question, then its answer. The last line is the new question. Build the list of messages, then print each as `role: content`.", starter: "import sys\n\nlines = sys.stdin.read().splitlines()\nmessages = []\n",
        cases: [{ stdin: inp([a, b]), out: o([a, b]) }, { stdin: inp([]), out: o([]) }],
        answer: "import sys\n\nlines = sys.stdin.read().splitlines()\nmessages = [{\"role\": \"system\", \"content\": lines[0]}]\nfor line in lines[1:-1]:\n    question, answer = line.split(\" => \")\n    messages.append({\"role\": \"user\", \"content\": question})\n    messages.append({\"role\": \"assistant\", \"content\": answer})\nmessages.append({\"role\": \"user\", \"content\": lines[-1]})\nfor m in messages:\n    print(f\"{m['role']}: {m['content']}\")" }; } },
    "pb36-cost": { lesson: "PB3.6", kind: "write", concepts: ["lm-cost"], vary: function (r) {
      function c(ti, to, pi, po) { return { stdin: ti * 1000 + " " + to * 1000 + "\n" + pi + " " + po, out: ((ti * pi + to * po) / 1000).toFixed(3) }; }
      var pi = 1 + r(5);
      return { prompt: "Line 1 has the tokens in and the tokens out. Line 2 has the price of a million of each. Print the cost to three decimal places.", starter: "tokens_in, tokens_out = map(int, input().split())\n",
        cases: [c(1 + r(90), 1 + r(20), pi, pi * 5), c(400, 0, 2, 9)],
        answer: "tokens_in, tokens_out = map(int, input().split())\nprice_in, price_out = map(float, input().split())\nprint(f\"{(tokens_in * price_in + tokens_out * price_out) / 1_000_000:.3f}\")" }; } },
    "pb36-fit": { lesson: "PB3.6", kind: "write", concepts: ["lm-cost"], vary: function (r) {
      function n(limit, sizes) { var left = limit - sizes[0], k = 0; for (var i = sizes.length - 1; i > 0 && sizes[i] <= left; i--) { left -= sizes[i]; k++; } return k; }
      var s = some(r, 6, 10, 60), lim = s[0] + s[5] + s[4] + r(70);
      return { prompt: "Line 1 is the context limit. Line 2 has the token count of each message, the system message first. Keep the system message, then as many of the newest messages in a row as fit. Print how many of those are kept.", starter: "limit = int(input())\nsizes = [int(n) for n in input().split()]\n",
        cases: [{ stdin: lim + "\n" + s.join(" "), out: String(n(lim, s)) }, { stdin: "50\n20 5 40 10 10", out: String(n(50, [20, 5, 40, 10, 10])) }, { stdin: "500\n20 30", out: "1" }],
        answer: "limit = int(input())\nsizes = [int(n) for n in input().split()]\nleft = limit - sizes[0]\nkept = 0\nfor size in reversed(sizes[1:]):\n    if size > left:\n        break\n    left -= size\n    kept += 1\nprint(kept)" }; } },
    "pb36-wait": { lesson: "PB3.6", kind: "predict", concepts: ["lm-retry"], vary: function (r) {
      var base = 1 + r(3), top = pick(r, [10, 15, 20, 30]), n = 4 + r(3);
      return { prompt: "What does this print?", src: "waits = [min(" + top + ", " + base + " * 2 ** n) for n in range(" + n + ")]\nprint(waits)\nprint(sum(waits), \"s at most\")", why: "Each wait is twice the last, until it meets the limit of " + top + "." }; } }
  } });

  /* PB3.7 */
})();

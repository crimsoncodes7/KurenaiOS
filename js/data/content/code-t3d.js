/* Kurenai OS — data/content/code-t3d.js
   Code · T3 · Part D · Grounded answers, T3.10–T3.12 (docs/code-plan.md §3.3), in the app
   on the FULL runtime (where: "sandbox", invariant 105), nullable on.

   Chunks and retrieval (T3.10), Answers with citations (T3.11), Evaluating an
   AI feature (T3.12), and Track T3's capstone, A RAG study helper (CT3; its
   Rider project is rp-ct3-study, whose files come from
   tools/code-projects/study-helper/).

   THE SMALL LIBRARIES at the end of the programs are T3B's and T3A's, taken
   over as they are (see the tops of code-t3b.js and code-t3a.js):

     EMB    T3.10: IEmbeddingGenerator, Embedding<float>, TensorPrimitives and
            ThemeModel, the stand-in that counts words in six lists
     LIB    T3.11–T3.12: IChatClient, ChatMessage, ChatResponse and
            ScriptedClient, as in T3.1
     COPY   T3.11–T3.12: a rule for a ScriptedClient. It copies the sentence of
            a source that shares most words with the question, and makes an
            answer up when nobody told it that it may say "not in the notes".

   mine() takes the libraries off before a task's rules are tested.          */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function run(id, cap, src, o) {
    o = typeof o === "string" ? { stdin: o } : (o || {});
    var r = { id: id, cap: cap, src: src, stdin: o.stdin || "" };
    if (o.fails) r.fails = true;
    if (o.fs) r.fs = o.fs;
    return { run: r };
  }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function mine(s) { return String(s).replace(/\/\/ -{4} a small library:[\s\S]*?\/\/ -{4} end of the small library -{4}/g, ""); }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(mine(s)); }, msg: msg }; }

  /* the stand-in's lists, here too so that a card can work its answer out */
  var THEMES = [
    "bread loaf flour dough bake baking oven cook cooking recipe soup",
    "computer laptop screen keyboard code program bug crash crashes software",
    "run running race match team goal training football player",
    "exam exams test revise revision study homework lesson marks",
    "bus train ticket station journey travel trip airport road",
    "money cost costs price pay save saving budget cheap"
  ];
  function count(text) {
    var words = String(text).toLowerCase().split(/[ .,?!:\n]+/).filter(Boolean);
    return THEMES.map(function (t) { var l = t.split(" "); return words.filter(function (w) { return l.indexOf(w) >= 0; }).length; });
  }
  function cosine(a, b) {
    var d = 0, x = 0, y = 0;
    for (var i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; }
    return d / (Math.sqrt(x) * Math.sqrt(y));
  }

  function emb() {
    return C`

// ---- a small library: the same names as Microsoft.Extensions.AI ----
interface IEmbeddingGenerator<TInput, TEmbedding>
{
    Task<GeneratedEmbeddings<TEmbedding>> GenerateAsync(IEnumerable<TInput> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default);
}

class EmbeddingGenerationOptions
{
    public string? ModelId { get; set; }
    public int? Dimensions { get; set; }
}

class Embedding<T>(ReadOnlyMemory<T> vector)
{
    public ReadOnlyMemory<T> Vector { get; } = vector;
    public int Dimensions => Vector.Length;
}

class GeneratedEmbeddings<TEmbedding>(IEnumerable<TEmbedding> embeddings) : List<TEmbedding>(embeddings);

static class EmbeddingExtensions
{
    public static async Task<ReadOnlyMemory<float>> GenerateVectorAsync(this IEmbeddingGenerator<string, Embedding<float>> generator, string value, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
        => (await generator.GenerateAsync([value], options, cancellationToken))[0].Vector;
}

static class TensorPrimitives   // in the package System.Numerics.Tensors
{
    public static float CosineSimilarity(ReadOnlySpan<float> x, ReadOnlySpan<float> y)
    {
        if (x.Length != y.Length) throw new ArgumentException("Input span arguments must all have the same length.");
        float dot = 0, xx = 0, yy = 0;
        for (int i = 0; i < x.Length; i++) { dot += x[i] * y[i]; xx += x[i] * x[i]; yy += y[i] * y[i]; }
        return dot / (MathF.Sqrt(xx) * MathF.Sqrt(yy));
    }
}

// a stand-in for an embedding model: it counts a text's words in six lists that a person wrote
class ThemeModel : IEmbeddingGenerator<string, Embedding<float>>
{
    public static readonly string[] Themes =
    [
` + THEMES.map(function (t) { return "        \"" + t + "\""; }).join(",\n") + C`
    ];
    public int Calls { get; private set; }
    public int Texts { get; private set; }

    public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        List<string> texts = [.. values];
        Calls++;
        Texts += texts.Count;
        return Task.FromResult(new GeneratedEmbeddings<Embedding<float>>(texts.Select(t => new Embedding<float>(Count(t)))));
    }

    static float[] Count(string text)
    {
        string[] words = text.ToLowerInvariant().Split([' ', '.', ',', '?', '!', ':', '\n'], StringSplitOptions.RemoveEmptyEntries);
        return [.. Themes.Select(theme => (float)words.Count(word => theme.Split(' ').Contains(word)))];
    }
}
// ---- end of the small library ----`;
  }
  function chat() {
    return C`

// ---- a small library: the same names as Microsoft.Extensions.AI ----
interface IChatClient
{
    Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default);
}

readonly record struct ChatRole(string Value)
{
    public static ChatRole System => new("system");
    public static ChatRole User => new("user");
    public static ChatRole Assistant => new("assistant");
    public override string ToString() => Value;
}

class ChatMessage(ChatRole role, string? text)
{
    public ChatRole Role { get; set; } = role;
    public string Text { get; } = text ?? "";
    public override string ToString() => Text;
}

class ChatOptions
{
    public string? ModelId { get; set; }
    public float? Temperature { get; set; }
}

class UsageDetails
{
    public long? InputTokenCount { get; set; }
    public long? OutputTokenCount { get; set; }
    public long? TotalTokenCount { get; set; }
}

class ChatResponse(ChatMessage message)
{
    public IList<ChatMessage> Messages { get; } = [message];
    public UsageDetails? Usage { get; set; }
    public string Text => string.Concat(Messages.Select(m => m.Text));
    public override string ToString() => Text;
}

static class ChatExtensions
{
    public static Task<ChatResponse> GetResponseAsync(this IChatClient client, string text, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => client.GetResponseAsync([new ChatMessage(ChatRole.User, text)], options, cancellationToken);

    public static void AddMessages(this IList<ChatMessage> list, ChatResponse response)
    {
        foreach (ChatMessage message in response.Messages) list.Add(message);
    }
}

// a stand-in for a model: it plays a script, or follows one rule; a word counts as a token
class ScriptedClient(Func<IReadOnlyList<ChatMessage>, string> answer) : IChatClient
{
    public ScriptedClient(params string[] replies) : this(Play(new Queue<string>(replies))) { }
    static Func<IReadOnlyList<ChatMessage>, string> Play(Queue<string> script) => _ => script.Dequeue();

    public List<IReadOnlyList<ChatMessage>> Calls { get; } = [];

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        List<ChatMessage> sent = [.. messages];
        Calls.Add(sent);
        string reply = answer(sent);
        long tokensIn = sent.Sum(m => Count(m.Text)), tokensOut = Count(reply);
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, reply))
        {
            Usage = new UsageDetails { InputTokenCount = tokensIn, OutputTokenCount = tokensOut, TotalTokenCount = tokensIn + tokensOut }
        });
    }

    static int Count(string text) => text.Split([' ', '\n'], StringSplitOptions.RemoveEmptyEntries).Length;
}
// ---- end of the small library ----`;
  }
  var EMB = emb();
  var LIB = chat();

  /* ================================================================
     T3.10 Chunks and retrieval
     ================================================================ */
  K.add({ concepts: {
    "rag-chunk": { name: "Cutting notes into chunks", lesson: "T3.10", about: "at headings and paragraphs, with the headings kept, an id and a limit" },
    "rag-retrieve": { name: "Fetching the few that matter", lesson: "T3.10", about: "the best k above a floor, within a budget of words" },
    "rag-hit": { name: "Hit rate at k", lesson: "T3.10", about: "was the passage with the answer among those sent?" }
  } });

  /* one long note, and the pieces of code that several programs share */
  var TRIP = C`string note = """
    # Trip to Leeds
    The club goes in May.

    ## Getting there
    The train leaves at nine. Keep your ticket for the journey back.

    ## The match
    Our team plays at two. There is training on Thursday.

    ## Food
    Lunch is soup and bread in the hall.

    ## Money
    Twelve pounds, to Mrs Okafor by Friday.
    """;
`;
  var CUT = C`

static List<Chunk> CutAtHeadings(string id, string note)
{
    List<Chunk> chunks = [];
    List<string> lines = [];
    string title = "", heading = "";
    foreach (string line in note.ReplaceLineEndings("\n").Split('\n'))
    {
        bool isTitle = line.StartsWith("# "), isHeading = line.StartsWith("## ");
        if (!isTitle && !isHeading)
        {
            lines.Add(line);
            continue;
        }
        Close();
        if (isTitle) (title, heading) = (line[2..].Trim(), "");
        else heading = line[3..].Trim();
    }
    Close();
    return chunks;

    void Close()
    {
        string text = string.Join('\n', lines).Trim();
        lines.Clear();
        if (text == "") return;
        chunks.Add(new Chunk($"{id}#{chunks.Count + 1}", heading == "" ? title : $"{title} > {heading}", text));
    }
}`;
  var CHUNK = C`

record Chunk(string Id, string Heading, string Text)
{
    public string Content => $"{Heading}\n{Text}";
}`;
  var FIND = CHUNK + C`

record Found(Chunk Chunk, float Score);

class ChunkIndex(IEmbeddingGenerator<string, Embedding<float>> generator)
{
    readonly List<(Chunk Chunk, ReadOnlyMemory<float> Vector)> entries = [];

    public async Task AddAsync(IReadOnlyList<Chunk> chunks)
    {
        var made = await generator.GenerateAsync(chunks.Select(c => c.Content));
        for (int i = 0; i < chunks.Count; i++) entries.Add((chunks[i], made[i].Vector));
    }

    public async Task<List<Found>> FindAsync(string question, int top = 3, float floor = 0.5f)
    {
        ReadOnlyMemory<float> vector = await generator.GenerateVectorAsync(question);
        return [.. entries
            .Select(e => new Found(e.Chunk, TensorPrimitives.CosineSimilarity(vector.Span, e.Vector.Span)))
            .Where(f => f.Score >= floor)
            .OrderByDescending(f => f.Score)
            .Take(top)];
    }
}`;
  var WORDS = C`

static int Words(string text) => text.Split([' ', '\n'], StringSplitOptions.RemoveEmptyEntries).Length;`;

  lesson("T3.10", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A model has never read your notes. To answer from them, it must be sent them, in the question.",
        "Sending all of them each time is slow and dear (T3.2), and a few years of notes will not fit. A model also answers better from one page than from a hundred with that page inside.",
        "T3.5 finds the right **note**. But a long note is about many things, and its one vector is a blend of them all."
      ] },
      run("blend", "the whole note, and one part of it, against the same question", C`var model = new ThemeModel();
` + TRIP + C`
string part = "Getting there\nThe train leaves at nine. Keep your ticket for the journey back.";

var question = await model.GenerateVectorAsync("When does the train leave?");
foreach (string text in new[] { note, part })
{
    var vector = await model.GenerateVectorAsync(text);
    float score = TensorPrimitives.CosineSimilarity(question.Span, vector.Span);
    Console.WriteLine($"{score:F2} for {Words(text)} words");
}` + WORDS + EMB),
      { ul: [
        "The whole note scores lower, because most of it is about other things. It is also four times as long.",
        "So cut each note into pieces, find the few that matter, and send only those. A piece is a **chunk**. Fetching the few is **retrieval**.",
        "The whole plan is **retrieval-augmented generation**, or **RAG**: retrieve first, then have the model write from what was found. This lesson does the first half, and T3.11 the second."
      ] },
      call("info", "The model here is a stand-in", [
        "It is T3.4's `ThemeModel`, which counts a text's words in six lists: cooking, computers, sport, study, travel, money. Its scores are only good for showing the code.",
        "The numbers for a real model, and for your own notes, will be others. The last part of *Variations* shows how to get them."
      ]),
      page("Core idea"),
      run("headings", "a note is cut where its writer cut it", TRIP + C`
foreach (Chunk chunk in CutAtHeadings("trip.md", note))
    Console.WriteLine($"{chunk.Id} [{chunk.Heading}] {chunk.Text}");` + CUT + CHUNK),
      { ul: [
        "A heading starts a new subject, so it is the best place to cut. The person who wrote the note has done the thinking.",
        "Each chunk keeps three things: an **id** that says where it came from, its **headings**, and its text."
      ] },
      run("find", "index the chunks, then ask", C`var model = new ThemeModel();
` + TRIP + C`
var index = new ChunkIndex(model);
await index.AddAsync(CutAtHeadings("trip.md", note));

foreach (string question in new[] { "When does the train leave?", "What does it cost?", "Who won the vote?" })
{
    List<Found> found = await index.FindAsync(question, top: 2);
    Console.WriteLine(question);
    foreach (Found f in found) Console.WriteLine($"  {f.Score:F2} {f.Chunk.Id} {f.Chunk.Text}");
    if (found.Count == 0) Console.WriteLine("  nothing close");
}` + CUT + FIND + EMB),
      { ul: [
        "`ChunkIndex` is T3.5's `NoteIndex` with chunks in place of notes. All that was said there still holds: fingerprints, a file, the model's name.",
        "The `Money` chunk does not have the word *cost* or *pay* in it. It was found by its heading, because `Content` puts the heading in front of the text **before** it is embedded.",
        "The first question brings a stranger along: the opening chunk, whose title has *trip* in it. That is why you send the best few and not only the best one.",
        "Nothing is close to the last question, so nothing is sent. T3.11 turns that into an honest answer."
      ] },
      page("Rules"),
      { table: { head: ["When you cut", "Because"], rows: [
        ["cut at headings first, then between paragraphs, then between sentences", "never in the middle of a thought, if it can be helped"],
        ["put the note's title and heading in front of each chunk", "\"It closes at three.\" What does?"],
        ["one subject a chunk", "its vector then points one way"],
        ["set a limit in tokens, below the embedding model's own", "what is over that limit is refused, or dropped without a word (T3.4)"],
        ["give each chunk an id with the note in it", "to show the source, and to replace the note's chunks when it changes"]
      ] } },
      { table: { head: ["When you fetch", "Because"], rows: [
        ["take the best **k**, often 3 to 10", "the best one is not always first"],
        ["set a **floor**", "something is always nearest, even to nonsense (T3.4)"],
        ["set a **budget** of tokens for all of them", "they are paid for with every question"]
      ] } },
      { ul: [
        "A size that suits everybody does not exist. A few hundred tokens a chunk is a common start. Then measure.",
        "Small chunks are found more surely, and may leave out what is needed to understand them. Large ones have it, and cost more and blend more."
      ] },
      page("Variations"),
      { h: "A section that is too long" },
      run("pack", "join paragraphs while they fit", C`string text = """
    Mix the flour, the water and the salt.

    Leave it for an hour.

    Knead it for ten minutes, until it no longer sticks to your hands.

    Bake it.
    """;
foreach (string piece in Pack(text, limit: 14))
    Console.WriteLine($"({Words(piece)} words) {piece.Replace("\n\n", " / ")}");

static List<string> Pack(string text, int limit)
{
    List<string> pieces = [];
    string piece = "";
    foreach (string paragraph in text.Split("\n\n"))
    {
        string longer = piece == "" ? paragraph : $"{piece}\n\n{paragraph}";
        if (Words(longer) <= limit)
        {
            piece = longer;
            continue;
        }
        if (piece != "") pieces.Add(piece);
        piece = paragraph;
    }
    if (piece != "") pieces.Add(piece);
    return pieces;
}` + WORDS),
      { ul: [
        "This fills a chunk until the next paragraph would not fit, then begins another.",
        "A paragraph that is itself over the limit stays whole here. Cut it at its sentences with the same method."
      ] },
      { h: "Text with no headings" },
      run("overlap", "windows of ten words; each repeats the last three", C`string[] words = "Bring the blue form to the office before noon on Friday. Without it nobody can get on the coach. The office is next to the hall.".Split(' ');
int size = 10, overlap = 3;
for (int start = 0; ; start += size - overlap)
{
    int end = Math.Min(start + size, words.Length);
    Console.WriteLine($"{start,2}: {string.Join(' ', words[start..end])}");
    if (end == words.Length) break;
}`),
      { ul: [
        "A transcript or a scanned page may have nothing to cut at. Then take windows of a fixed size.",
        "The repeated words are the **overlap**. A short fact that lies across a cut is then whole in one of the two.",
        "It has a price: the same words are embedded twice, and both neighbours may be sent. When you can cut at sentences and headings, you need little or none."
      ] },
      { h: "Within a budget" },
      run("budget", "walk down the ranking and take what fits", C`(string Id, int Words)[] ranking = [("bio.md#4", 120), ("bio.md#5", 310), ("lab.md#1", 90), ("bio.md#2", 60)];
int left = 280;
List<string> sent = [];
foreach (var (id, words) in ranking)
{
    if (words > left) continue;
    sent.Add(id);
    left -= words;
}
Console.WriteLine($"{string.Join(", ", sent)}; {left} words left");`),
      { ul: [
        "`continue`, not `break`: one long chunk does not keep out the shorter ones below it.",
        "Count what you really send: the headings and the numbers round each chunk too."
      ] },
      { h: "Not all from one note" },
      run("spread", "at most two chunks a note", C`(string Id, float Score)[] ranking = [("bio.md#4", 0.91f), ("bio.md#5", 0.90f), ("bio.md#6", 0.88f), ("lab.md#1", 0.80f)];

var spread = ranking
    .GroupBy(r => r.Id.Split('#')[0])
    .SelectMany(note => note.Take(2))
    .OrderByDescending(r => r.Score)
    .Take(3);
Console.WriteLine(string.Join(", ", spread.Select(r => r.Id)));`),
      { ul: [ "Three chunks that say nearly the same are one chunk paid for three times. With overlap this happens often.", "`GroupBy` keeps the order inside each group (9.8), so `Take(2)` takes each note's best two." ] },
      { h: "Find with a small piece, send a larger one" },
      run("parent", "sentences are searched, their section is sent", C`var model = new ThemeModel();
Dictionary<string, string> sections = new()
{
    ["trip#1"] = "The train leaves at nine. Be there ten minutes early. Mr Lee has the list.",
    ["trip#2"] = "Our team plays at two. Bring a drink. It may rain."
};
var pieces = sections.SelectMany(s => s.Value.Split(". ").Select(sentence => (Section: s.Key, Text: sentence))).ToList();
var made = await model.GenerateAsync(pieces.Select(p => p.Text));

var question = await model.GenerateVectorAsync("Which train do I take?");
int best = Enumerable.Range(0, pieces.Count).MaxBy(i => TensorPrimitives.CosineSimilarity(question.Span, made[i].Vector.Span));
Console.WriteLine($"found: {pieces[best].Text}");
Console.WriteLine($"sent:  {sections[pieces[best].Section]}");` + EMB),
      { ul: [ "A single sentence is about one thing, so it is easy to find. Its section says the rest: here, to be early.", "When several sentences of one section are found, send the section once.", "Four of the six sentences have a vector of zeros here, whose cosine is not a number (T3.4). `MaxBy` passes those over." ] },
      { h: "Let the model ask for the search" },
      cs("the search as a tool: Microsoft.Extensions.AI 11.1.0, run in a scratch project", C`using System.ComponentModel;
using Microsoft.Extensions.AI;

Chunk[] chunks =
[
    new("school.md#2", "Library", "The library closes at three on Fridays."),
    new("school.md#3", "Canteen", "The canteen sells soup on Fridays.")
];

[Description("Searches the user's own notes. Gives the few passages that fit best, or an empty list.")]
Chunk[] SearchNotes([Description("What to look for, as a short question")] string query)
    => [.. chunks.Where(c => query.Contains(c.Heading, StringComparison.OrdinalIgnoreCase)).Take(3)];

AIFunction search = AIFunctionFactory.Create(SearchNotes, "search_notes");
Console.WriteLine(search.JsonSchema);
Console.WriteLine(await search.InvokeAsync(new AIFunctionArguments { ["query"] = "library on Friday" }));
Console.WriteLine(await search.InvokeAsync(new AIFunctionArguments { ["query"] = "the gym" }));

record Chunk(string Id, string Heading, string Text);`),
      txt("what it printed", C`{"type":"object","properties":{"query":{"description":"What to look for, as a short question","type":"string"}},"required":["query"]}
[
  {
    "id": "school.md#2",
    "heading": "Library",
    "text": "The library closes at three on Fridays."
  }
]
[]`),
      { ul: [
        "**Search first, always** is the simple plan: one search, one call. It suits a box where people ask about their notes.",
        "**Search as a tool** (T3.7) lets the model decide whether to search, and in which words. It can search twice. It can also forget to, and each search is another call.",
        "To stay short, this search only looks for the heading. Yours would call `FindAsync`."
      ] },
      { h: "Count in tokens" },
      cs("Microsoft.ML.Tokenizers 3.0.0 with its O200kBase data package, run in a scratch project", C`using Microsoft.ML.Tokenizers;

Tokenizer tokenizer = TiktokenTokenizer.CreateForEncoding("o200k_base");

foreach (string text in new[] { "The library closes at three.", "Photosynthesis", "図書館は三時に閉まります。", "if (count >= 10) return;" })
{
    int words = text.Split(' ').Length;
    Console.WriteLine($"{words} words, {text.Length} characters, {tokenizer.CountTokens(text)} tokens: {text}");
}

string note = "The library closes at three. The gate is locked at four.";
int cut = tokenizer.GetIndexByTokenCount(note, 8, out _, out int counted);
Console.WriteLine($"{counted} tokens reach: {note[..cut]}");`),
      txt("what it printed", C`5 words, 28 characters, 6 tokens: The library closes at three.
1 words, 14 characters, 2 tokens: Photosynthesis
1 words, 13 characters, 11 tokens: 図書館は三時に閉まります。
5 words, 24 characters, 9 tokens: if (count >= 10) return;
8 tokens reach: The library closes at three. The gate`),
      { ul: [
        "Models have limits in tokens, not words. In plain English the two are close. In code, long words and Japanese they are not.",
        "Each family of models has its own way of cutting tokens. This one is of some OpenAI models. For another it is an estimate, so leave room."
      ] },
      { h: "Measure the search" },
      run("hits", "the same questions, for three ways to cut", C`var model = new ThemeModel();
` + TRIP + C`
(string Question, string Answer)[] cases =
[
    ("When does the train leave?", "leaves at nine"),
    ("When is the match?", "plays at two"),
    ("Is there training?", "training on Thursday"),
    ("Is there soup?", "Lunch is soup"),
    ("What does it cost?", "Twelve pounds")
];
string[] words = note.Split([' ', '\n'], StringSplitOptions.RemoveEmptyEntries);
Dictionary<string, List<Chunk>> ways = new()
{
    ["whole note"] = [new Chunk("trip.md#1", "", note)],
    ["8 words"] = [.. words.Chunk(8).Select((w, i) => new Chunk($"trip.md#{i + 1}", "", string.Join(' ', w)))],
    ["headings"] = CutAtHeadings("trip.md", note)
};
foreach (var (name, chunks) in ways)
{
    var index = new ChunkIndex(model);
    await index.AddAsync(chunks);
    int hits = 0, sent = 0;
    foreach (var (question, answer) in cases)
    {
        List<Found> found = await index.FindAsync(question, top: 2, floor: 0.3f);
        if (found.Any(f => f.Chunk.Text.Contains(answer))) hits++;
        sent += found.Sum(f => Words(f.Chunk.Content));
    }
    Console.WriteLine($"{name}: {hits} of {cases.Length} found, {sent / cases.Length} words a question");
}` + CUT + WORDS + FIND + EMB),
      { ul: [
        "**Hit rate at k** is the share of the questions whose answer is in the k chunks that were sent.",
        "The whole note has every answer, but it is about so many things that the question on cost did not find it. When it is found, all of it is sent.",
        "Eight words at a time is cheap, and cuts two of the answers in half. The headings do both jobs here.",
        "Each case has a few **words from the answer**, not a chunk's id. The ids change with every way of cutting; the words stay in the note.",
        "Five questions are far too few to choose by. T3.12 makes a proper set."
      ] },
      page("Under the hood"),
      run("count", "what overlap costs, for 10,000 words", C`foreach (var (size, overlap) in new[] { (200, 0), (200, 50), (200, 100), (200, 180) })
{
    int step = size - overlap;
    int chunks = (int)Math.Ceiling((10_000 - overlap) / (double)step);
    Console.WriteLine($"size {size}, overlap {overlap,3}: {chunks,3} chunks, {chunks * size,6} words to embed at most");
}`),
      { ul: [
        "Each chunk after the first adds only `size - overlap` new words. With half of each repeated, you embed and keep about twice as much.",
        "A change near the top of a long note moves every window after it, and all their fingerprints change. A cut at headings moves only what was edited."
      ] },
      page("Pitfalls"),
      { h: "Take does not give a List — CS0266" },
      run("pit-take", "a query is not yet a list", C`List<string> ranking = ["trip.md#2", "trip.md#5", "trip.md#1"];
List<string> best = ranking.Take(2);
Console.WriteLine(best.Count);`),
      "`List<string> best = [.. ranking.Take(2)];` or `.ToList()` (9.10).",
      { h: "The last window runs past the end — ArgumentOutOfRangeException" },
      run("pit-end", "the text is seldom a whole number of windows long", C`string text = "The gate is locked at four.";
for (int start = 0; start < text.Length; start += 10)
    Console.WriteLine(text[start..(start + 10)]);`),
      "End at `Math.Min(start + 10, text.Length)`.",
      { h: "A chunk that has lost its heading" },
      run("pit-heading", "the same section, embedded without and with its heading", C`var model = new ThemeModel();
var question = await model.GenerateVectorAsync("What does the trip cost?");
foreach (string content in new[] { "Twelve pounds, to Mrs Okafor by Friday.", "Trip to Leeds > Money\nTwelve pounds, to Mrs Okafor by Friday." })
{
    var vector = await model.GenerateVectorAsync(content);
    float score = TensorPrimitives.CosineSimilarity(question.Span, vector.Span);
    Console.WriteLine(float.IsNaN(score) ? "never found" : $"{score:F2}");
}` + EMB),
      "The model that answers needs it as well. Send the headings with the text, not only when you embed.",
      { h: "An overlap as large as the window" },
      "With `size` 100 and `overlap` 100, each step is 0 words, and the loop never ends. Refuse it at the start: `ArgumentOutOfRangeException.ThrowIfGreaterThanOrEqual(overlap, size);`",
      { h: "A comment in code taken for a heading" },
      "A note about the terminal has a line `# install the tools` inside a block of code. It starts with `# `, so the note is cut there. Watch for the three backticks that open and close a block, and take no headings between them.",
      { h: "Ids that move" },
      "Add a section at the top, and `trip.md#2` is now another passage. An old answer that points to it is wrong. Keep the passage's heading and text beside a saved answer, not only the id.",
      page("Choosing"),
      { table: { head: ["Way to cut", "Good when", "The price"], rows: [
        ["at headings", "notes, books, documentation", "sections may be very long or very short"],
        ["paragraphs up to a limit", "articles, long sections", "a chunk may join two subjects"],
        ["fixed windows with overlap", "transcripts, text with no form", "cuts in the middle of thoughts; repeats"],
        ["one record a chunk", "cards, homework, rows of a table", "none: do not cut what is already small"],
        ["no cutting: send it all", "a few short pages in total", "paid for at every question; nothing is ever missed"]
      ] } },
      { ul: [ "Begin with the last row. If everything fits and you can afford it, you need no search at all." ] },
      page("Connections"),
      { ul: [ "**Back:** T3.4 vectors, cosine and floors; T3.5 the index, fingerprints, and words and meaning joined; T3.2 tokens and cost; 9.8 and 9.9 LINQ. PB3.8 does all of this in Python.", "**Next:** T3.11 builds the prompt from what was found; T3.12 measures search and answers together; the capstone, *A RAG study helper*, has both.", "**Computer Science:** a search engine keeps an index too, and ranks what it finds." ] },
      page("Good practice"),
      { ul: [ "Print your chunks and read twenty of them. Most faults can be seen at once.", "Search by words **and** by meaning, joined (T3.5). Names and codes are lost otherwise.", "Filter by subject or date before you rank.", "Write ten real questions, with words from the answer, before you change any size." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Cut at the headings*, *Sentences in chunks* and *Search within a budget*." ] },
      page("Quick reference"),
      run("qr", "cut, index, find", C`var index = new ChunkIndex(new ThemeModel());
await index.AddAsync(CutAtHeadings("a.md", "# Friday\n## Food\nSoup and bread.\n## Sport\nA match at two."));
foreach (Found f in await index.FindAsync("What do we cook?", top: 1))
    Console.WriteLine($"{f.Chunk.Id} {f.Chunk.Heading}: {f.Chunk.Text}");` + CUT + FIND + EMB),
      { ul: [ "Cut at headings, then paragraphs, then sentences. Keep the headings with the text.", "A chunk: id with the note in it, headings, text. Embed headings and text together.", "Fetch: floor, best k, budget, not all from one note.", "Windows: the step is `size - overlap`; stop at the end.", "Hit rate at k: how often the answer is in what was sent." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS0266", "a query used as a List: collect it first", "Pitfalls"], ["ArgumentOutOfRangeException", "a window past the end of the text", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string[] words = "a b c d e f g".Split(' ');
for (int start = 0; start + 1 < words.Length; start += 2)
    Console.WriteLine(string.Join("", words[start..Math.Min(start + 3, words.Length)]));`, why: "Windows of three words with a step of two, so each begins with the last word of the one before.", concepts: ["rag-chunk"] },
        { id: "p2", src: C`(string Id, float Score, int Words)[] ranking = [("a", 0.9f, 50), ("b", 0.8f, 70), ("c", 0.7f, 30), ("d", 0.4f, 10)];
int left = 100;
foreach (var r in ranking.Where(r => r.Score >= 0.5f))
    if (r.Words <= left)
    {
        left -= r.Words;
        Console.Write(r.Id + " ");
    }
Console.WriteLine(left);`, why: "a leaves 50, b does not fit, c does. d is under the floor, so its 10 words are never looked at.", concepts: ["rag-retrieve"] },
        { id: "p3", src: C`(string Answer, string[] Found)[] cases = [("nine", ["at nine", "at two"]), ("soup", ["bread", "soup"]), ("rain", ["sun", "wind"])];
foreach (int k in new[] { 1, 2 })
    Console.WriteLine($"{k}: {cases.Count(c => c.Found.Take(k).Any(f => f.Contains(c.Answer)))} of {cases.Length}");`, why: "The first is found at once, the second only among two, the third never.", concepts: ["rag-hit"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that every window repeats the last two words of the one before.", src: C`int size = 5, overlap = 2;
for (int start = 0; start < 9; start += @@)
    Console.Write(start + " ");
Console.WriteLine();`, out: "0 3 6", answer: "size - overlap", concepts: ["rag-chunk"] },
        { id: "f2", q: "Fill the gap so that no note gives more than one chunk.", src: C`string[] ranking = ["bio#4", "bio#5", "lab#1", "bio#2"];
var spread = ranking.GroupBy(id => id.Split('#')[0]).SelectMany(note => note.@@);
Console.WriteLine(string.Join(" ", spread));`, out: "bio#4 lab#1", answer: "Take(1)", concepts: ["rag-retrieve"] }
      ],
      bug: [
        { id: "b1", q: "The long chunk does not fit, but the next one does. It should print `a c`.", src: C`(string Id, int Words)[] ranking = [("a", 40), ("b", 200), ("c", 50)];
int left = 100;
List<string> sent = [];
foreach (var (id, words) in ranking)
{
    if (words > left) break;
    sent.Add(id);
    left -= words;
}
Console.WriteLine(string.Join(" ", sent));`, out: "a c", fixedText: "goes on to the next", why: "`break` ends the whole walk at the first chunk that is too long. `continue` passes over that one only.", concepts: ["rag-retrieve"] },
        { id: "b2", q: "Both ways to cut have the answer, so it should print `2 of 2`.", src: C`string[][] ways = [["The gate is locked at four."], ["The gate is", "locked at four."]];
int hits = 0;
foreach (string[] chunks in ways)
    if (chunks[0].Contains("at four")) hits++;
Console.WriteLine($"{hits} of {ways.Length}");`, out: "2 of 2", fixedText: "looks in every chunk", why: "It looks only in the first chunk. A hit is the answer in **any** of the chunks: `chunks.Any(c => c.Contains(\"at four\"))`.", concepts: ["rag-hit"] }
      ]
    },
    flashcards: [
      ["What is retrieval-augmented generation (RAG)?", "First fetch the few passages that matter to the question, then have the model write its answer from them."],
      ["What is a chunk?", "A piece of a longer text, small enough to be about one thing, that is embedded and fetched on its own."],
      ["Where is the best place to cut a note?", "At its headings. Then between paragraphs, then between sentences."],
      ["Why put the headings in front of a chunk's text?", "The text alone may not say what it is about. The search needs it, and so does the model that answers."],
      ["What does overlap between windows buy, and what does it cost?", "A short fact across a cut stays whole in one of them. The same words are embedded, kept and perhaps sent twice."],
      ["Which three limits go on what you fetch?", "A floor for the score, a number k, and a budget of tokens."],
      ["What is hit rate at k?", "The share of test questions whose answer is somewhere in the k chunks that were fetched."],
      ["When do you need no chunks and no search?", "When everything together is short enough to send with each question."]
    ],
    quiz: [
      { q: "Answers about one long note are poor, though the note is always found. Try first…", opts: ["sending two copies of the note", "cutting it at its headings", "a higher floor for the score", "a longer list of notes"], ans: 1, why: "One vector for many subjects is a blend, and the model has to find the line in a long text." },
      { q: "A chunk reads \"It closes at three on Fridays.\" What is missing?", opts: ["an overlap with its neighbour", "a second vector for the day", "its id, so it cannot be ranked", "the heading that says what closes"], ans: 3, why: "Without it neither the search nor the reader knows that this is about the library." },
      { q: "You raise k from 3 to 8. The hit rate can…", opts: ["stay the same or go up", "only go up", "go up or down", "only stay the same"], ans: 0, why: "The first three are still among the eight. More are sent, though, and paid for." },
      { q: "Your twelve recipes come to two pages. The best plan for questions about them?", opts: ["windows of 50 words, half overlapping", "one chunk for each sentence", "send all of them with each question", "a vector database on a server"], ans: 2, why: "Nothing can be missed, and there is nothing to build. Search is for what does not fit." }
    ]
  });

  var SEARCHER = C`var model = new ThemeModel();
List<(string Id, string Text)> chunks = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "---")
    chunks.Add((line.Split('|')[0], line.Split('|')[1]));
`;
  K.add({ tasks: {
    "T3.10-headings": { lesson: "T3.10", title: "Cut at the headings", tier: "warm-up", minutes: 15, concepts: ["rag-chunk"],
      statement: ["The input is one note. Its first line is `# ` and the title. A line that starts with `## ` begins a section. Read to the end of the input: empty lines are part of the note.", "Print one line for each chunk, `N. HEADINGS: W words`, numbered from 1. `HEADINGS` is the title alone for text before the first section, and `TITLE > SECTION` after that. `W` counts the text's words, not the heading's.", "A section with no text gives no chunk. `#tag` with no space after the `#` is ordinary text."],
      starter: C`string title = (Console.ReadLine() ?? "# ")[2..];
string? line;
while ((line = Console.ReadLine()) is not null)
{
}`,
      examples: [{ stdin: "# Leeds\nWe go in May.\n\n## Travel\nThe train leaves at nine.\nBe early.\n\n## Food\n\n## Money\nTwelve pounds.", out: "1. Leeds: 4 words\n2. Leeds > Travel: 7 words\n3. Leeds > Money: 2 words" }],
      hidden: [{ stdin: "# Empty", out: "" }, { stdin: "# Tags\n## One\n#maths is hard\n##nor a heading\n\n## Two\n\n\nlast words here", out: "1. Tags > One: 6 words\n2. Tags > Two: 3 words" }, { stdin: "# A\n## B\n## C\n## D\nx", out: "1. A > D: 1 words" }],
      hints: ["Keep the current headings in one variable and the count of words so far in another. At each `## ` line, and once after the loop, print the chunk if it has any words.", "line.StartsWith(\"## \") tells a section from `##nor a heading`.", "words += line.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;"],
      answer: C`string title = (Console.ReadLine() ?? "# ")[2..];
string headings = title;
int number = 0, words = 0;
string? line;
while ((line = Console.ReadLine()) is not null)
{
    if (line.StartsWith("## "))
    {
        Close();
        headings = $"{title} > {line[3..]}";
    }
    else words += line.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}
Close();

void Close()
{
    if (words > 0) Console.WriteLine($"{++number}. {headings}: {words} words");
    words = 0;
}` },
    "T3.10-pack": { lesson: "T3.10", title: "Sentences in chunks", tier: "core", minutes: 25, concepts: ["rag-chunk"],
      statement: ["The first line is a limit in words. Each line after it is one sentence. Join sentences into chunks of at most that many words, in order: add the next sentence while it fits, else begin a new chunk.", "A new chunk begins with the **last sentence of the one before**, when that sentence and the next one fit in the limit together. Otherwise it begins with the next one alone. A sentence longer than the limit is a chunk by itself.", "Print each chunk as `(W) TEXT`: its number of words, then its sentences with a space between them."],
      starter: C`int limit = int.Parse(Console.ReadLine()!);
List<string> chunk = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
}`,
      examples: [{ stdin: "8\nThe gate opens at six.\nBe early.\nThe hall is cold.\nWear a coat.", out: "(7) The gate opens at six. Be early.\n(6) Be early. The hall is cold.\n(7) The hall is cold. Wear a coat." }],
      hidden: [{ stdin: "5\nOne two three four.\nFive six seven eight nine ten.\nEleven.\nTwelve.", out: "(4) One two three four.\n(6) Five six seven eight nine ten.\n(2) Eleven. Twelve." }, { stdin: "10\nJust one.", out: "(2) Just one." }, { stdin: "4\na b\nc d\ne f\ng h i\nj", out: "(4) a b c d\n(4) c d e f\n(4) g h i j" }, { stdin: "3\n", out: "" }],
      rules: [],
      hints: ["int Words(IEnumerable<string> sentences) => sentences.Sum(s => s.Split(' ').Length); then ask whether Words([.. chunk, line]) <= limit.", "When it does not fit and the chunk is not empty: print it, then List<string> next = [chunk[^1], line]; keep next when it fits, else [line].", "After the loop, print the last chunk if it has a sentence. Test the case where one sentence is over the limit."],
      answer: C`int limit = int.Parse(Console.ReadLine()!);
List<string> chunk = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    if (chunk.Count == 0 || Words([.. chunk, line]) <= limit)
    {
        chunk.Add(line);
        continue;
    }
    Print(chunk);
    List<string> next = [chunk[^1], line];
    chunk = Words(next) <= limit ? next : [line];
}
if (chunk.Count > 0) Print(chunk);

static int Words(List<string> sentences) => sentences.Sum(s => s.Split(' ').Length);
static void Print(List<string> sentences) => Console.WriteLine($"({Words(sentences)}) {string.Join(' ', sentences)}");` },
    "T3.10-budget": { lesson: "T3.10", title: "Search within a budget", tier: "stretch", minutes: 30, concepts: ["rag-retrieve", "rag-hit"],
      statement: ["Lines of `NOTE#N|TEXT` are chunks, up to `---`. The lines after it are `QUESTION|ANSWER`. Embed all the chunks once, in one call.", "For each question, rank the chunks with a cosine of at least 0.5, highest first; equals stay in the order of the input. Walk down the ranking. Leave a chunk out when two from its note have been sent already, or when its words do not fit in what is left of **15 words**. Stop when three have been sent.", "Print `QUESTION -> ID ID ID`, or `QUESTION -> nothing`. It is a hit when a chunk that was sent has `ANSWER` in its text. At the end print `hits H of N`."],
      starter: SEARCHER + EMB,
      examples: [{ stdin: "trip#1|The train leaves at nine\ntrip#2|Bring the train ticket and a snack for the long journey home\ntrip#3|Our bus stops at the station\ntrip#4|The journey back\nclub#1|The bus is blue\nclub#2|Bread and soup\n---\nWhich train is it?|at nine\nWhat do we cook?|soup\nWho sings?|nobody", out: "Which train is it? -> trip#1 trip#3 club#1\nWhat do we cook? -> club#2\nWho sings? -> nothing\nhits 2 of 3" }],
      hidden: [{ stdin: "a#1|exam one\na#2|exam two\na#3|exam three\nb#1|exam four\nc#1|exam five\n---\nexam|three\nexam|four", out: "exam -> a#1 a#2 b#1\nexam -> a#1 a#2 b#1\nhits 1 of 2" }, { stdin: "a#1|bread and money\nb#1|money\n---\nWhat price?|bread\n", out: "What price? -> b#1 a#1\nhits 1 of 1" }, { stdin: "x#1|one two three four five six seven eight nine ten match\nx#2|a match of four words\nx#3|the match\ny#1|goal\nz#1|race day today\n---\nmatch|race", out: "match -> x#1 x#3 y#1\nhits 0 of 1" }],
      rules: [uses(/CosineSimilarity/, "Score with TensorPrimitives.CosineSimilarity."), uses(/GenerateAsync\s*\(/, "Embed the chunks with one GenerateAsync.", "batch")],
      hints: ["var made = await model.GenerateAsync(chunks.Select(c => c.Text)); once. A score of NaN is not >= 0.5, so those drop out by themselves.", "In the walk: string note = id.Split('#')[0]; if (sent.Count(s => s.Id.StartsWith(note + \"#\")) == 2 || words > left) continue;", "Break when sent.Count is 3. Keep the texts of what was sent, and look for the answer in those only."],
      answer: SEARCHER + C`
var made = await model.GenerateAsync(chunks.Select(c => c.Text));
int hits = 0, asked = 0;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string question = line.Split('|')[0], answer = line.Split('|')[1];
    var vector = await model.GenerateVectorAsync(question);
    var ranking = chunks
        .Select((c, i) => (c.Id, c.Text, Score: TensorPrimitives.CosineSimilarity(vector.Span, made[i].Vector.Span)))
        .Where(c => c.Score >= 0.5f)
        .OrderByDescending(c => c.Score);

    List<(string Id, string Text)> sent = [];
    int left = 15;
    foreach (var (id, text, _) in ranking)
    {
        int words = text.Split(' ').Length;
        string note = id.Split('#')[0];
        if (words > left || sent.Count(s => s.Id.Split('#')[0] == note) == 2) continue;
        sent.Add((id, text));
        left -= words;
        if (sent.Count == 3) break;
    }
    asked++;
    if (sent.Any(s => s.Text.Contains(answer))) hits++;
    Console.WriteLine($"{question} -> {(sent.Count == 0 ? "nothing" : string.Join(" ", sent.Select(s => s.Id)))}");
}
Console.WriteLine($"hits {hits} of {asked}");` + EMB }
  } });

  /* ================================================================
     retrieval cards for T3.10
     ================================================================ */
  K.add({ cards: {
    "t3d-windows": { title: "Where do the windows start?", lesson: "T3.10", concepts: ["rag-chunk"], kind: "predict",
      vary: function (r) {
        var size = 4 + r(4), over = 1 + r(2), n = 2 * size + 2 + r(4);
        return { prompt: "What does this print?", label: n + " words, windows of " + size + ", overlap " + over, params: [],
          src: "int words = " + n + ", size = " + size + ", overlap = " + over + ";\nfor (int start = 0; ; start += size - overlap)\n{\n    int end = Math.Min(start + size, words);\n    Console.WriteLine($\"{start}..{end}\");\n    if (end == words) break;\n}",
          hint: "The step is the size less the overlap. The last window ends where the words end." };
      } },
    "t3d-sections": { title: "Headings for a chunk", lesson: "T3.10", concepts: ["rag-chunk"], kind: "write",
      vary: function (r) {
        var sep = pick(r, [" > ", " / ", ": ", " - "]);
        var sets = [["# Trip", "## Food", "Soup and bread", "## Money", "Twelve pounds"], ["# Biology", "Bring a pencil", "## Cells", "They divide", "They grow"], ["# Rome", "## Kings", "## Senate", "It met here"]];
        function out(ls) { var t = "", h = "", o = []; ls.forEach(function (l) { if (l.indexOf("## ") === 0) h = l.slice(3); else if (l.indexOf("# ") === 0) { t = l.slice(2); h = ""; } else o.push("[" + t + (h ? sep + h : "") + "] " + l); }); return o.join("\n"); }
        return { prompt: "A line `# ` begins a note and gives its title. A line `## ` begins a section of it. Every other line is text. Print each text line with its headings in front: `[Title" + sep + "Section] text`, or `[Title] text` before the first section.",
          label: "title" + sep + "section", params: [sep],
          starter: "string? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n}",
          cases: sets.map(function (s) { return { stdin: s.join("\n"), out: out(s) }; }),
          rules: [],
          hint: "Keep the title and the section in two variables. A new title clears the section.",
          answer: "string title = \"\", section = \"\";\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    if (line.StartsWith(\"## \")) section = line[3..];\n    else if (line.StartsWith(\"# \")) (title, section) = (line[2..], \"\");\n    else Console.WriteLine($\"[{title}{(section == \"\" ? \"\" : \"" + sep + "\" + section)}] {line}\");\n}" };
      } },
    "t3d-fits": { title: "What fits?", lesson: "T3.10", concepts: ["rag-retrieve"], kind: "write",
      vary: function (r) {
        var budget = 100 + 20 * r(6), top = 2 + r(2);
        var sets = [[["a", 60], ["b", 300], ["c", 40], ["d", 20], ["e", 5]], [["x", budget], ["y", 1]], [["p", budget + 1], ["q", 30], ["r", 30], ["s", 30], ["t", 10]], [["m", 900]]];
        function out(s) { var left = budget, got = []; s.forEach(function (x) { if (got.length < top && x[1] <= left) { got.push(x[0]); left -= x[1]; } }); return (got.length ? got.join(" ") : "nothing") + ", " + left + " left"; }
        return { prompt: "Each line is a chunk, `ID WORDS`, best first. Send at most " + top + " of them and at most " + budget + " words in all. A chunk that does not fit is passed over. Print the ids, or `nothing`, then `, N left`: the words still free.",
          label: top + " chunks, " + budget + " words", params: [String(budget), String(top)],
          starter: "int left = " + budget + ";\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n}",
          cases: sets.map(function (s) { return { stdin: s.map(function (x) { return x.join(" "); }).join("\n"), out: out(s) }; }),
          rules: [],
          hint: "if (sent.Count < " + top + " && words <= left) { … } and go on to the next line either way.",
          answer: "int left = " + budget + ";\nList<string> sent = [];\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    string[] parts = line.Split(' ');\n    int words = int.Parse(parts[1]);\n    if (sent.Count == " + top + " || words > left) continue;\n    sent.Add(parts[0]);\n    left -= words;\n}\nConsole.WriteLine($\"{(sent.Count == 0 ? \"nothing\" : string.Join(\" \", sent))}, {left} left\");" };
      } },
    "t3d-hitrate": { title: "Hit rate at k", lesson: "T3.10", concepts: ["rag-hit"], kind: "write",
      vary: function (r) {
        var k = 1 + r(3), i;
        function row() { var ids = ["1", "2", "3", "12", "13"], o = []; while (o.length < 4) { var x = pick(r, ids); if (o.indexOf(x) < 0) o.push(x); } return pick(r, ids) + ": " + o.join(" "); }
        var sets = [[], [], ["7:", "3: 13 3 1", "2: 2"]];
        for (i = 0; i < 4; i++) sets[0].push(row());
        for (i = 0; i < 5; i++) sets[1].push(row());
        function out(s) { var h = s.filter(function (l) { var p = l.split(":"); return p[1].split(" ").filter(Boolean).slice(0, k).indexOf(p[0]) >= 0; }).length; return h + " of " + s.length + ", " + (h / s.length).toFixed(2); }
        return { prompt: "Each line is a test question: the id of the right chunk, a colon, then the ids that were found, best first (perhaps none). Print the hit rate at " + k + " as `H of N, 0.00`.",
          label: "hit rate at " + k, params: [String(k)],
          starter: "int hits = 0, total = 0;\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n}",
          cases: sets.map(function (s) { return { stdin: s.join("\n"), out: out(s) }; }),
          rules: [],
          hint: "line.Split(':')[1].Split(' ', StringSplitOptions.RemoveEmptyEntries).Take(" + k + ").Contains(right). Divide by a double.",
          answer: "int hits = 0, total = 0;\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    string[] parts = line.Split(':');\n    total++;\n    if (parts[1].Split(' ', StringSplitOptions.RemoveEmptyEntries).Take(" + k + ").Contains(parts[0])) hits++;\n}\nConsole.WriteLine($\"{hits} of {total}, {(double)hits / total:F2}\");" };
      } }
  } });

})();

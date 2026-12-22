/* Kurenai OS — data/content/code-t3b.js
   Code · T3 · Part B · Search by meaning, T3.4–T3.6 (docs/code-plan.md §3.3), in the app
   on the FULL runtime (where: "sandbox", invariant 105), nullable on.

   Embeddings and cosine similarity (T3.4), A search over your notes (T3.5),
   Running a model inside your app (T3.6), and the part's Rider project,
   Semantic search over your notes (rp-t3b-search; its files come from
   tools/code-projects/semantic-search/).

   THE SMALL LIBRARY here follows T3A's rules (see the top of code-t3a.js):
   the SAME NAMES as the real packages, at the end of each program, taken off
   by mine() before a task's rules are tested.

     emb({})              T3.4: IEmbeddingGenerator<string, Embedding<float>>,
                          Embedding<T>, GeneratedEmbeddings<T>,
                          EmbeddingGenerationOptions, GenerateVectorAsync
     emb({ cosine: 1 })   T3.5: + TensorPrimitives.CosineSimilarity
                          (System.Numerics.Tensors)
     ONNX                 T3.6: InferenceSession, DenseTensor<T>, Tensor<T>,
                          NamedOnnxValue, OnnxRuntimeException, playing a tiny
                          model kept as JSON in the program's folder

   ThemeModel is the stand-in for an embedding model. It counts a text's
   words in six lists a person wrote, so its vectors have six numbers, each
   with a name. .Calls and .Texts say what it was asked to do. Left out, and
   said once in T3.4: GetService, Dispose, Usage and an embedding's ModelId. */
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
  function py(cap, src) { return { code: { lang: "python", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function mine(s) { return String(s).replace(/\/\/ -{4} a small library:[\s\S]*?\/\/ -{4} end of the small library -{4}/, ""); }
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

  function emb(o) {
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
` + (o.cosine ? C`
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
` : "") + C`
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
  var LIB = emb({});
  var LIB_COS = emb({ cosine: 1 });
  var COSINE = C`

static float Cosine(ReadOnlySpan<float> a, ReadOnlySpan<float> b)
{
    float dot = 0, squaresA = 0, squaresB = 0;
    for (int i = 0; i < a.Length; i++)
    {
        dot += a[i] * b[i];
        squaresA += a[i] * a[i];
        squaresB += b[i] * b[i];
    }
    return dot / (MathF.Sqrt(squaresA) * MathF.Sqrt(squaresB));
}`;

  K.add({ concepts: {
    "emb-vectors": { name: "Texts as vectors", lesson: "T3.4", about: "IEmbeddingGenerator, one call for many texts, the vector of each" },
    "emb-cosine": { name: "Cosine similarity", lesson: "T3.4", about: "how alike two directions are, and what a score does not say" },
    "emb-nearest": { name: "Ranking by closeness", lesson: "T3.4", about: "the nearest first, a floor, and a label from the nearest group" }
  } });

  /* ================================================================
     T3.4 Embeddings and cosine similarity
     ================================================================ */
  lesson("T3.4", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Your note says \"Bread needs an hour to rise\". You search for `loaf`, and `Contains` finds nothing.",
        "It compares letters. A person compares meanings, and would find the note at once."
      ] },
      run("letters", "the same subject, other letters", C`string[] notes = ["Bread needs an hour to rise.", "The match starts at three."];
foreach (string word in new[] { "bread", "loaf" })
{
    int found = notes.Count(n => n.Contains(word, StringComparison.OrdinalIgnoreCase));
    Console.WriteLine($"{word}: {found} found");
}`),
      { ul: [
        "An **embedding model** is a model that turns a text into a **vector**: a list of numbers of a fixed length. That vector is the text's **embedding**.",
        "It is trained so that texts with like meanings get vectors that point in like directions. PB3.2 shows where such numbers come from; you do not need it here.",
        "Then \"do these mean the same sort of thing?\" becomes a sum."
      ] },
      call("info", "The model here is a stand-in", [
        "`ThemeModel` counts a text's words in six lists that a person wrote: cooking, computers, sport, study, travel, money. So its vectors have six numbers.",
        "It **can** show the code: making vectors, comparing them, ranking. `loaf` and `bread` come out alike because one list holds both.",
        "It **cannot** show how good a real model is. It has learned nothing, and a word outside its lists counts for nothing. A real model gives hundreds or thousands of numbers, and no single one has a name."
      ]),
      page("Core idea"),
      run("hand", "three vectors, set by hand", C`float[] bread = [0.9f, 0.1f, 0.0f];
float[] loaf  = [0.8f, 0.2f, 0.1f];
float[] match = [0.0f, 0.1f, 0.9f];

Console.WriteLine($"bread and loaf:  {Cosine(bread, loaf):F2}");
Console.WriteLine($"bread and match: {Cosine(bread, match):F2}");` + COSINE),
      { ul: [
        "**Cosine similarity** says how alike two directions are: 1 is the same way, 0 is at right angles (nothing in common), −1 is opposite.",
        "That is about directions. With a real model, two unrelated texts seldom score as low as 0, and two opposite statements do not score −1 (see Pitfalls).",
        "Multiply the numbers place by place and add them up: that is the **dot product**. Then divide by both lengths. A vector's length is the square root of its squares added up.",
        "`ReadOnlySpan<float>` is a view of an array that a method may read and not change. An array goes in as it is."
      ] },
      run("made", "the same sum, on vectors a model made", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
string[] notes = ["Bread needs an hour to rise.", "The match starts at three.", "The bus to the match costs two pounds."];

GeneratedEmbeddings<Embedding<float>> made = await generator.GenerateAsync(notes);
ReadOnlyMemory<float> question = await generator.GenerateVectorAsync("How long do I bake a loaf?");

Console.WriteLine($"{made.Count} vectors of {made[0].Dimensions} numbers");
for (int i = 0; i < notes.Length; i++)
    Console.WriteLine($"{Cosine(question.Span, made[i].Vector.Span):F2}  {notes[i]}");` + COSINE + LIB),
      { ul: [
        "`IEmbeddingGenerator<string, Embedding<float>>` is the embedding partner of `IChatClient` (T3.1): strings go in, vectors of `float` come out.",
        "`GenerateAsync` takes many texts. `GenerateVectorAsync` is the shortcut for one.",
        "`Vector` is a `ReadOnlyMemory<float>`: a view that can be kept in a field. Its `.Span` is the form you do sums on.",
        "The question shares no word with the first note, and the note still comes out on top."
      ] },
      page("Rules"),
      { table: { head: ["Rule", "Why"], rows: [
        ["Use the **same model** for the texts and the question", "each model has its own directions; across two models a score means nothing"],
        ["Both vectors have the same number of numbers", "the sum goes place by place"],
        ["The answers come in the order of the texts", "`made[i]` belongs to `notes[i]`"],
        ["Send many texts in one call", "one trip is faster than fifty; a service has a limit for one call"],
        ["Compare scores of one model with each other", "one model calls 0.5 close, another calls it far"],
        ["A vector of zeros has no direction", "the sum gives `NaN`, \"not a number\""]
      ] } },
      run("length", "three times the words, the same subject", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var made = await generator.GenerateAsync(
[
    "Bake the bread.",
    "Bake the bread. Bake the bread. Bake the bread.",
    "The bus to the match costs two pounds."
]);
ReadOnlyMemory<float> question = await generator.GenerateVectorAsync("bread for the match");

foreach (Embedding<float> note in made)
    Console.WriteLine($"dot {Dot(question.Span, note.Vector.Span)}, cosine {Cosine(question.Span, note.Vector.Span):F2}");

static float Dot(ReadOnlySpan<float> a, ReadOnlySpan<float> b)
{
    float sum = 0;
    for (int i = 0; i < a.Length; i++) sum += a[i] * b[i];
    return sum;
}` + COSINE + LIB),
      { ul: [ "The dot product grew because the text did. Cosine did not: only the direction counts." ] },
      page("Variations"),
      { h: "The nearest first" },
      run("rank", "score every text, then sort downwards", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
string[] notes = ["Revise chapter 4 before the exam.", "The bus to the exam costs two pounds.", "My laptop screen is black.", "Homework: test the code."];
var made = await generator.GenerateAsync(notes);
var question = await generator.GenerateVectorAsync("How do I study for a test?");

var ranked = notes
    .Select((text, i) => (Text: text, Score: Cosine(question.Span, made[i].Vector.Span)))
    .OrderByDescending(hit => hit.Score);
foreach (var hit in ranked)
    Console.WriteLine($"{hit.Score:F2}  {hit.Text}");` + COSINE + LIB),
      { ul: [ "`Select` with an index gives each text and its place, which is also its vector's place.", "The score sorts the notes. It is not a chance or a mark: 0.58 does not mean 58% right." ] },
      { h: "When nothing is close" },
      run("floor", "somebody is always nearest, so set a floor", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
string[] notes = ["Bread needs an hour to rise.", "The match starts at three."];
var made = await generator.GenerateAsync(notes);

foreach (string question in new[] { "a recipe for soup", "cheap train ticket", "the cat next door" })
{
    var vector = await generator.GenerateVectorAsync(question);
    var close = notes.Where((_, i) => Cosine(vector.Span, made[i].Vector.Span) >= 0.5f).ToList();
    Console.WriteLine($"{question}: {(close.Count == 0 ? "nothing close" : string.Join(" ", close))}");
}` + COSINE + LIB),
      { ul: [
        "0.5 suits this stand-in only. For a real model, take questions whose answers you know, look at the scores of good and bad notes, and pick a number between.",
        "\"the cat next door\" has no word on any list. Its vector is all zeros and its score is `NaN`, and `NaN >= 0.5f` is false."
      ] },
      { h: "Make each length 1, once" },
      run("unit", "then the dot product is the cosine", C`float[] a = Unit([3, 4]), b = Unit([4, 3]);
Console.WriteLine(string.Join(" ", a));
Console.WriteLine($"{a[0] * b[0] + a[1] * b[1]:F2}");
Console.WriteLine($"{Cosine([3, 4], [4, 3]):F2}");

static float[] Unit(float[] v)
{
    float length = MathF.Sqrt(v.Sum(x => x * x));
    return length == 0 ? v : [.. v.Select(x => x / length)];
}` + COSINE),
      { ul: [ "A vector of length 1 is a **unit vector**. Many models give them already; the model's page says so.", "A search over many notes then does less work for each one.", "A vector of zeros has no direction to keep. `Unit` leaves it alone, and its dot product is 0, not `NaN`." ] },
      { h: "Which two say the same?" },
      run("pairs", "every pair once", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
string[] ideas = ["Fix the crash on the laptop", "Bake bread", "The program crashes on my computer", "Revise for the exam"];
var made = await generator.GenerateAsync(ideas);

for (int i = 0; i < ideas.Length; i++)
    for (int j = i + 1; j < ideas.Length; j++)
    {
        float score = Cosine(made[i].Vector.Span, made[j].Vector.Span);
        if (score >= 0.9f) Console.WriteLine($"{ideas[i]} = {ideas[j]}");
    }` + COSINE + LIB),
      { ul: [ "`j` starts at `i + 1`, so no text meets itself and no pair comes twice.", "Show such a pair to a person. Do not delete one on the strength of a score." ] },
      { h: "Sort texts with a few examples" },
      run("label", "the label of the nearest group", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var groups = new Dictionary<string, float[]>
{
    ["Kitchen"] = await CentreAsync("Bake a loaf", "Soup recipe"),
    ["School"] = await CentreAsync("Homework for the lesson", "Exam on Monday")
};
foreach (string text in new[] { "Test the oven, then cook", "Revise for the test" })
{
    var vector = await generator.GenerateVectorAsync(text);
    var best = groups.MaxBy(g => Cosine(vector.Span, g.Value));
    Console.WriteLine($"{best.Key}: {text}");
}

async Task<float[]> CentreAsync(params string[] examples)
{
    var made = await generator.GenerateAsync(examples);
    return [.. Enumerable.Range(0, made[0].Dimensions).Select(i => made.Average(e => e.Vector.Span[i]))];
}` + COSINE + LIB),
      { ul: [ "The **centre** of a group is the average of its vectors, place by place.", "A new group needs a few examples and no training. PB2.9 trains a proper classifier, and shows how to judge one." ] },
      { h: "The real library" },
      cs("Microsoft.Extensions.AI 11.1.0 with vectors set by hand: a whole program, run in a scratch project", C`using System.Numerics.Tensors;
using Microsoft.Extensions.AI;

using IEmbeddingGenerator<string, Embedding<float>> generator = new HandMade();
string[] notes = ["Bread needs an hour to rise.", "The match starts at three."];

GeneratedEmbeddings<Embedding<float>> made = await generator.GenerateAsync(notes);
ReadOnlyMemory<float> question = await generator.GenerateVectorAsync("How long do I bake a loaf?");
for (int i = 0; i < notes.Length; i++)
{
    float score = TensorPrimitives.CosineSimilarity(question.Span, made[i].Vector.Span);
    Console.WriteLine($"{score:F2}  {notes[i]}");
}

class HandMade : IEmbeddingGenerator<string, Embedding<float>>
{
    static readonly Dictionary<string, float[]> Vectors = new()
    {
        ["Bread needs an hour to rise."] = [0.9f, 0.1f, 0.0f],
        ["The match starts at three."] = [0.0f, 0.1f, 0.9f],
        ["How long do I bake a loaf?"] = [0.8f, 0.2f, 0.1f]
    };

    public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
        => Task.FromResult(new GeneratedEmbeddings<Embedding<float>>(values.Select(v => new Embedding<float>(Vectors[v]))));

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "0.98  Bread needs an hour to rise.\n0.15  The match starts at three."),
      { ul: [ "`TensorPrimitives.CosineSimilarity` comes from the package `System.Numerics.Tensors`, which this library brings with it. It works on several numbers at once, so use it and not your own loop.", "The real interface also has `GetService` and `Dispose`; an `Embedding` can hold its `ModelId`, and the list has a `Usage`, in tokens (T3.2)." ] },
      cs("a real provider: this was compiled, and not run, because it needs a key", C`using System.Numerics.Tensors;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;

IConfiguration settings = new ConfigurationBuilder()
    .AddUserSecrets<Program>()
    .AddEnvironmentVariables()
    .Build();
string key = settings["AI:Key"] ?? throw new InvalidOperationException("Set AI:Key first.");
string model = settings["AI:EmbeddingModel"] ?? throw new InvalidOperationException("Set AI:EmbeddingModel first.");

IEmbeddingGenerator<string, Embedding<float>> generator =
    new OpenAI.Embeddings.EmbeddingClient(model, key).AsIEmbeddingGenerator();

var made = await generator.GenerateAsync(["The car will not start.", "My vehicle has broken down."]);
Console.WriteLine($"{made[0].Dimensions} numbers, {made.Usage?.InputTokenCount} tokens");
Console.WriteLine(TensorPrimitives.CosineSimilarity(made[0].Vector.Span, made[1].Vector.Span));`),
      { ul: [
        "The package is `Microsoft.Extensions.AI.OpenAI`, checked in December 2026. The model's name is a setting, as in T3.1.",
        "An embedding model is not a chat model: it writes nothing. Some companies with chat models have no embedding model, and then you use another's.",
        "Read the model's page for two things. Some models want a note and a question marked as such, for example by a word in front. And each reads only so many tokens of one text: the rest is refused, or dropped without a word. T3.10 cuts long notes into pieces.",
        "Every text you embed is sent to the provider. T3.6 keeps it on your own machine."
      ] },
      page("Under the hood"),
      run("inside", "where the stand-in's six numbers come from", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var vector = await generator.GenerateVectorAsync("The train ticket to the match costs ten pounds");
for (int i = 0; i < vector.Length; i++)
    Console.WriteLine($"{vector.Span[i]}  {ThemeModel.Themes[i].Split(' ')[0]}, …");` + LIB),
      { ul: [
        "A real model cuts the text into tokens (PB3.1), works out a vector for each token from the tokens around it, and joins those into one, often by their average.",
        "So the order of words and the words near them count. In the stand-in they do not.",
        "The numbers are `float`, 4 bytes each. A vector of 1,000 numbers takes 4,000 bytes, often more than the note itself."
      ] },
      page("Pitfalls"),
      { h: "The embedding in place of its vector — CS1503" },
      run("pit-type", "an Embedding<float> holds the numbers; it is not them", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var made = await generator.GenerateAsync(["bread", "loaf"]);
Console.WriteLine(Cosine(made[0], made[1]));` + COSINE + LIB),
      "`Cosine(made[0].Vector.Span, made[1].Vector.Span)`.",
      { h: "Vectors of two lengths — IndexOutOfRangeException" },
      run("pit-length", "three numbers against two", C`float[] fromOneModel = [0.2f, 0.4f, 0.1f], fromAnother = [0.3f, 0.5f];
Console.WriteLine(Cosine(fromOneModel, fromAnother));` + COSINE),
      "Two models were mixed. Swap the arguments and this loop would give a number and no error, so check the lengths. `TensorPrimitives` does: it throws an `ArgumentException`. Two models with vectors of the **same** length give no error at all, and nonsense.",
      { h: "NaN slips past a \"too low\" test" },
      run("pit-nan", "not below the floor, and not above it", C`float score = Cosine([0, 0], [1, 2]);
Console.WriteLine(score);
Console.WriteLine(score < 0.5f ? "too far" : "close!");
Console.WriteLine(score >= 0.5f ? "close!" : "too far");` + COSINE),
      "Every comparison with `NaN` is false. Ask whether the score is **high enough**, never whether it is too low, or return 0 when a length is 0.",
      { h: "Sorted the wrong way" },
      run("pit-order", "OrderBy puts the furthest first", C`var scores = new Dictionary<string, float> { ["bread"] = 0.97f, ["match"] = 0.12f, ["soup"] = 0.81f };
Console.WriteLine(scores.OrderBy(s => s.Value).First().Key);` ),
      "A high **similarity** is near, so it is `OrderByDescending`. A **distance** is the other way round. Some libraries give a cosine distance, which is 1 minus the similarity.",
      { h: "Opposites can be close" },
      run("pit-opposite", "the same subject is not the same answer", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var made = await generator.GenerateAsync(["The exam was easy.", "The exam was not easy at all."]);
Console.WriteLine($"{Cosine(made[0].Vector.Span, made[1].Vector.Span):F2}");` + COSINE + LIB),
      "The stand-in has no word for `not`. Real models see it, and still often place such a pair close together, for both are about how hard an exam was. Closeness finds texts **about** the same thing. It never tells you that they agree.",
      page("Choosing"),
      { table: { head: ["To compare", "Use", "Take care"], rows: [
        ["two texts by meaning", "embeddings and cosine", "costs a model; a score explains nothing"],
        ["unit vectors, many of them", "the dot product", "the same order as cosine, and less work"],
        ["points in space", "distance (Pythagoras)", "length counts, not only direction"],
        ["an exact name, code or number", "`Contains`, or a dictionary", "fails on other words for the same thing (T3.5)"],
        ["spelling mistakes", "edit distance", "knows nothing of meaning"]
      ] } },
      page("Connections"),
      { ul: [ "**Back:** 9.8 `OrderByDescending`; 9.9 aggregates; 11.5 async; T3.1 interfaces and stand-ins. PB3.2 has the same sums in Python, and vectors made from a text.", "**Next:** T3.5 a search over saved notes; T3.6 a model with no network; T3.10 pieces of long notes.", "**Computer Science:** AQA 4.2.8.1, vectors: the dot product, and using it to find the angle between two vectors. The cosine here is the cosine of that angle." ] },
      page("Good practice"),
      { ul: [ "Take `IEmbeddingGenerator<string, Embedding<float>>` in the constructor, so that a test can hand in a stand-in.", "Collect the texts, then make one call.", "Keep the model's name beside every vector you save.", "Never decide about a person from a closeness score. Such models learn the habits of the text they were trained on, unfair ones too (PB3.2)." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Which is nearest?*, *Said before?* and *Sort by example*." ] },
      page("Quick reference"),
      run("qr", "texts to vectors, vectors to a score", C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var made = await generator.GenerateAsync(["cook soup", "bake bread", "catch the bus"]);
Console.WriteLine($"{Cosine(made[0].Vector.Span, made[1].Vector.Span):F2} {Cosine(made[0].Vector.Span, made[2].Vector.Span):F2}");` + COSINE + LIB),
      { ul: [ "`await generator.GenerateAsync(texts)`; `made[i].Vector.Span`; `made[i].Dimensions`.", "`await generator.GenerateVectorAsync(text)` for one.", "Cosine: dot product ÷ (length × length). 1 same way, 0 nothing shared, −1 opposite.", "Real library: `TensorPrimitives.CosineSimilarity(a.Span, b.Span)`.", "The same model for both sides; nearest first is `OrderByDescending`." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS1503", "an Embedding passed where its Vector.Span is wanted", "Pitfalls"], ["IndexOutOfRangeException", "two vectors of different lengths", "Pitfalls"], ["NaN", "a vector of zeros was compared", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Console.WriteLine($"{Cosine([1, 2], [2, 4]):F2} {Cosine([1, 2], [2, -1]):F2} {Cosine([1, 2], [-1, -2]):F2}");` + COSINE, why: "Twice as long is the same direction; 1 × 2 + 2 × −1 is 0; the last points the other way.", concepts: ["emb-cosine"] },
        { id: "p2", src: C`var model = new ThemeModel();
await model.GenerateAsync(["bread", "bus", "exam"]);
var vector = await model.GenerateVectorAsync("Pay for the bus and the train");
Console.WriteLine($"{model.Calls} calls, {model.Texts} texts");
Console.WriteLine(string.Join(" ", vector.ToArray()));` + LIB, why: "Three texts went in one call and one in another; the last text has two travel words and one about money.", concepts: ["emb-vectors"] },
        { id: "p3", src: C`var scores = new Dictionary<string, float> { ["a"] = 0.4f, ["b"] = float.NaN, ["c"] = 0.9f, ["d"] = 0.6f };
Console.WriteLine(string.Join(" ", scores.Where(s => s.Value >= 0.5f).OrderByDescending(s => s.Value).Select(s => s.Key)));`, why: "0.4 is under the floor and NaN is never at least anything; the rest go from the highest down.", concepts: ["emb-nearest"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the nearest note is printed.", src: C`var notes = new Dictionary<string, float[]> { ["soup"] = [2, 0, 1], ["bus"] = [0, 3, 0], ["race"] = [0, 1, 4] };
float[] question = [0, 0, 2];
Console.WriteLine(notes.@@(n => Cosine(question, n.Value)).Key);` + COSINE, out: "race", answer: "MaxBy", concepts: ["emb-nearest"] },
        { id: "f2", q: "Fill the gap to give the method the numbers.", src: C`IEmbeddingGenerator<string, Embedding<float>> generator = new ThemeModel();
var made = await generator.GenerateAsync(["a cheap trip", "save money"]);
Console.WriteLine($"{Cosine(made[0].@@, made[1].Vector.Span):F2}");` + COSINE + LIB, out: "0.71", answer: "Vector.Span", concepts: ["emb-vectors"] }
      ],
      bug: [
        { id: "b1", q: "Two texts on one subject should score `1.00`.", src: C`float[] note = [2, 0], longNote = [6, 0];
Console.WriteLine($"{Score(note, longNote):F2}");

static float Score(float[] a, float[] b)
{
    float dot = 0, lengthA = 0, lengthB = 0;
    for (int i = 0; i < a.Length; i++)
    {
        dot += a[i] * b[i];
        lengthA += a[i] * a[i];
        lengthB += b[i] * b[i];
    }
    return dot / (lengthA * lengthB);
}`, out: "1.00", fixedText: "square roots", why: "The sums of squares are not yet the lengths. Divide by `MathF.Sqrt(lengthA) * MathF.Sqrt(lengthB)`.", concepts: ["emb-cosine"] },
        { id: "b2", q: "It should embed all three texts in one call and print `1 call`.", src: C`var model = new ThemeModel();
string[] texts = ["bake bread", "catch the bus", "pass the exam"];
var vectors = new List<ReadOnlyMemory<float>>();
foreach (string text in texts)
    vectors.Add(await model.GenerateVectorAsync(text));
Console.WriteLine($"{model.Calls} call{(model.Calls == 1 ? "" : "s")}");` + LIB, out: "1 call", fixedText: "one call", why: "Each turn of the loop goes to the model. `var made = await model.GenerateAsync(texts);` sends them together, and `made[i]` belongs to `texts[i]`.", concepts: ["emb-vectors"] }
      ]
    },
    flashcards: [
      ["What is an embedding?", "A vector, a list of numbers of a fixed length, that a model makes from a text so that like meanings point in like directions."],
      ["How do you work out cosine similarity?", "Multiply place by place and add up (the dot product), then divide by both vectors' lengths."],
      ["What do cosines of 1, 0 and −1 mean?", "The same direction; at right angles, nothing in common; opposite directions. Opposite meanings do not score −1."],
      ["Why must the question and the notes use the same embedding model?", "Each model has its own directions. A score across two models means nothing, even when the vectors are equally long."],
      ["Why cosine and not the plain dot product?", "The dot product also grows with the vectors' lengths, so a long text can win on length alone."],
      ["When is the plain dot product enough?", "When every vector already has length 1. Then it equals the cosine."],
      ["What does the cosine give for a vector of zeros, and how do you test for it safely?", "NaN. Ask score >= floor: every comparison with NaN is false."],
      ["Two notes score 0.95. Do they agree?", "Not necessarily. They are about the same thing; one may say the opposite of the other."]
    ],
    quiz: [
      { q: "Which score is the strongest sign that two texts are on the same subject, with one model?", opts: ["a cosine of 0.91", "a cosine of −0.98", "a cosine of 0.04", "a cosine of NaN"], ans: 0, why: "Near 1 is the same direction. A cosine near −1 points the opposite way." },
      { q: "You change to a better embedding model. What about the vectors you saved?", opts: ["keep them: the texts have not changed", "make every one again with the new model", "scale them to the length of the new ones", "average each with its new vector"], ans: 1, why: "Old and new vectors have different directions and cannot be compared." },
      { q: "A search always returns three notes, even for nonsense. What is missing?", opts: ["a second model to check the first", "a longer vector for every note", "a floor that a score has to reach", "a dot product in place of cosine"], ans: 2, why: "Some note is always the nearest. Only a floor lets a search answer nothing." },
      { q: "ThemeModel gives \"loaf\" and \"bread\" the same vector because…", opts: ["it was trained on recipes", "the two words have five letters", "they often stand side by side", "a person put both in one list"], ans: 3, why: "It has learned nothing. A real model places words by the text it was trained on." }
    ]
  });

  var READ_VECTOR = C`static float[] Read(string numbers) => [.. numbers.Split(' ').Select(float.Parse)];`;
  K.add({ tasks: {
    "T3.4-nearest": { lesson: "T3.4", title: "Which is nearest?", tier: "warm-up", minutes: 15, concepts: ["emb-cosine", "emb-nearest"],
      statement: ["The first line is a question's vector, such as `1 0 2`. Each other line is a name, a colon and that note's vector, equally long.", "For each note print `NAME: SCORE`, the cosine similarity to two decimal places. When either vector is all zeros, print `NAME: none`.", "At the end print `nearest: NAME`, or `nearest: nothing` when no note has a score. When two are equal, the earlier one wins."],
      starter: C`float[] question = Read(Console.ReadLine() ?? "");

` + READ_VECTOR,
      examples: [{ stdin: "1 0 2\nsoup: 3 0 5\nbus: 0 4 0\nrace: 0 0 0", out: "soup: 1.00\nbus: 0.00\nrace: none\nnearest: soup" }],
      hidden: [{ stdin: "0 0\na: 1 2\nb: 3 4", out: "a: none\nb: none\nnearest: nothing" }, { stdin: "3 4\na: -3 -4\nb: 4 3\nc: 8 6\nd: 30 1", out: "a: -1.00\nb: 0.96\nc: 0.96\nd: 0.63\nnearest: b" }, { stdin: "1 1\nx: -1 -2", out: "x: -0.95\nnearest: x" }],
      rules: [uses(/Sqrt|Pow\s*\(/, "A length is a square root: MathF.Sqrt.")],
      hints: ["Loop over the places: dot += a[i] * b[i]; and the two sums of squares. Then dot / (MathF.Sqrt(squaresA) * MathF.Sqrt(squaresB)).", "Return a float?: null when a sum of squares is 0. A score can be negative, so do not start the best at 0.", "string[] parts = line.Split(\": \"); then if (score is float s && (best is null || s > best)) { best = s; name = parts[0]; }"],
      answer: C`float[] question = Read(Console.ReadLine() ?? "");
string nearest = "nothing";
float? best = null;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(": ");
    float? score = Cosine(question, Read(parts[1]));
    Console.WriteLine($"{parts[0]}: {(score is float s ? s.ToString("F2") : "none")}");
    if (score is not null && (best is null || score > best))
    {
        best = score;
        nearest = parts[0];
    }
}
Console.WriteLine($"nearest: {nearest}");

static float? Cosine(float[] a, float[] b)
{
    float dot = 0, squaresA = 0, squaresB = 0;
    for (int i = 0; i < a.Length; i++)
    {
        dot += a[i] * b[i];
        squaresA += a[i] * a[i];
        squaresB += b[i] * b[i];
    }
    if (squaresA == 0 || squaresB == 0) return null;
    return dot / (MathF.Sqrt(squaresA) * MathF.Sqrt(squaresB));
}

` + READ_VECTOR },
    "T3.4-repeat": { lesson: "T3.4", title: "Said before?", tier: "core", minutes: 20, concepts: ["emb-vectors", "emb-cosine"],
      statement: ["Each line is an idea for a study club. Say which ideas repeat an earlier one.", "Compare each idea with every idea before it. When the highest score is at least 0.9, print `N repeats M`, where M is the number of the earlier idea with that score (the first of them, if several are equal). Otherwise print `N is new`. When an idea's vector is all zeros, print `N cannot be compared`, and never match it with anything.", "Ideas are numbered from 1. Send them all to the model in **one** call: the last line of the starter prints how many calls you made."],
      starter: C`var model = new ThemeModel();

Console.WriteLine($"calls: {model.Calls}");` + COSINE + LIB,
      examples: [{ stdin: "Bake bread for the club\nA football match\nA cat calendar\nCook soup from a recipe\nA team race", out: "1 is new\n2 is new\n3 cannot be compared\n4 repeats 1\n5 repeats 2\ncalls: 1" }],
      hidden: [{ stdin: "A cat calendar\nA cat calendar\nA cheap trip\nSave money on the bus\nA cheap bus", out: "1 cannot be compared\n2 cannot be compared\n3 is new\n4 repeats 3\n5 repeats 3\ncalls: 1" }, { stdin: "Revise together", out: "1 is new\ncalls: 1" }],
      rules: [uses(/GenerateAsync\s*\(/, "Send the list with GenerateAsync.")],
      hints: ["Read every line into a List<string> first. Then var made = await model.GenerateAsync(ideas);", "For idea i, loop j from 0 to i - 1 and keep the best score and its j. Use > and the first of equals stays.", "All zeros: made[i].Vector.ToArray().All(x => x == 0). A NaN score is never greater than the best, so an earlier zero vector drops out by itself."],
      answer: C`var model = new ThemeModel();
List<string> ideas = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "") ideas.Add(line);

var made = await model.GenerateAsync(ideas);
for (int i = 0; i < ideas.Count; i++)
{
    if (made[i].Vector.ToArray().All(x => x == 0))
    {
        Console.WriteLine($"{i + 1} cannot be compared");
        continue;
    }
    float best = 0;
    int match = -1;
    for (int j = 0; j < i; j++)
    {
        float score = Cosine(made[i].Vector.Span, made[j].Vector.Span);
        if (score > best)
        {
            best = score;
            match = j;
        }
    }
    Console.WriteLine(best >= 0.9f ? $"{i + 1} repeats {match + 1}" : $"{i + 1} is new");
}
Console.WriteLine($"calls: {model.Calls}");` + COSINE + LIB },
    "T3.4-sort": { lesson: "T3.4", title: "Sort by example", tier: "stretch", minutes: 25, concepts: ["emb-nearest", "emb-vectors"],
      statement: ["Lines of `LABEL: TEXT` are examples. A line `---` ends them. Every line after it is a text to sort.", "A label's **centre** is the average of its examples' vectors. Give each text the label whose centre has the highest cosine, and print `LABEL <- TEXT`.", "Print `? <- TEXT` when you cannot tell: when the best score is under 0.5 (or there is none), or when the second best is within 0.1 of it. The starter reads both lists."],
      starter: C`var model = new ThemeModel();
List<(string Label, string Text)> examples = [];
List<string> texts = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "---")
    examples.Add((line.Split(": ")[0], line.Split(": ")[1]));
while ((line = Console.ReadLine()) is not null && line != "") texts.Add(line);
` + COSINE + LIB,
      examples: [{ stdin: "Kitchen: Bake a loaf\nSchool: Homework for the lesson\nKitchen: Soup recipe\nSchool: Exam on Monday\nTravel: The bus is late\n---\nCook the bread\nRevise on the train\nA test at the station, then a lesson\nFeed the cat", out: "Kitchen <- Cook the bread\n? <- Revise on the train\nSchool <- A test at the station, then a lesson\n? <- Feed the cat" }],
      hidden: [{ stdin: "Home: Bake bread\nHome: The bus\nWork: Revise for the exam\n---\nThe train\nA lesson\nCook on the train", out: "? <- The train\nWork <- A lesson\nHome <- Cook on the train" }, { stdin: "Money: Save for the trip\nTravel: A trip by train\n---\nA cheap price\nThe airport road", out: "Money <- A cheap price\nTravel <- The airport road" }, { stdin: "Sport: A race\n---\nThe team bus\nThe match\nA bug in the code", out: "Sport <- The team bus\nSport <- The match\n? <- A bug in the code" }],
      hints: ["foreach (var group in examples.GroupBy(e => e.Label)) { var made = await model.GenerateAsync(group.Select(e => e.Text)); … }", "The centre: for each place i, made.Average(e => e.Vector.Span[i]). Keep the centres in a Dictionary<string, float[]>.", "Score every centre and sort downwards. NaN sorts last, but test best >= 0.5f. With only one label there is no second best."],
      answer: C`var model = new ThemeModel();
List<(string Label, string Text)> examples = [];
List<string> texts = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "---")
    examples.Add((line.Split(": ")[0], line.Split(": ")[1]));
while ((line = Console.ReadLine()) is not null && line != "") texts.Add(line);

var centres = new Dictionary<string, float[]>();
foreach (var group in examples.GroupBy(e => e.Label))
{
    var made = await model.GenerateAsync(group.Select(e => e.Text));
    centres[group.Key] = [.. Enumerable.Range(0, made[0].Dimensions).Select(i => made.Average(e => e.Vector.Span[i]))];
}

var vectors = await model.GenerateAsync(texts);
for (int t = 0; t < texts.Count; t++)
{
    var ranked = centres
        .Select(c => (Label: c.Key, Score: Cosine(vectors[t].Vector.Span, c.Value)))
        .OrderByDescending(c => c.Score)
        .ToList();
    bool clear = ranked[0].Score >= 0.5f && (ranked.Count == 1 || ranked[0].Score - ranked[1].Score > 0.1f);
    Console.WriteLine($"{(clear ? ranked[0].Label : "?")} <- {texts[t]}");
}` + COSINE + LIB }
  } });

  /* ================================================================
     retrieval cards for T3.4
     ================================================================ */
  K.add({ cards: {
    "t3b-cosine": { title: "Dot and cosine", lesson: "T3.4", concepts: ["emb-cosine"], kind: "predict",
      vary: function (r) {
        var p = pick(r, [[[3, 4], [4, 3]], [[1, 0], [3, 4]], [[0, 2], [3, 4]], [[3, 4], [6, 8]], [[1, 0], [0, 5]], [[3, 4], [-3, -4]], [[5, 0], [4, 3]], [[0, 1], [-3, 4]]]), k = 1 + r(3);
        var a = p[0].map(function (x) { return x * k; }), b = p[1];
        return { prompt: "What does this print? Work the two lengths out first.", label: "[" + a.join(", ") + "] and [" + b.join(", ") + "]", params: [],
          src: "float[] a = [" + a.join(", ") + "], b = [" + b.join(", ") + "];\nfloat dot = a[0] * b[0] + a[1] * b[1];\nfloat lengths = MathF.Sqrt(a[0] * a[0] + a[1] * a[1]) * MathF.Sqrt(b[0] * b[0] + b[1] * b[1]);\nConsole.WriteLine($\"{dot} {dot / lengths:F2}\");",
          hint: "The dot product: multiply place by place, then add. The length of [3, 4] is 5." };
      } },
    "t3b-embed": { title: "One call for all the texts", lesson: "T3.4", concepts: ["emb-vectors"], kind: "write",
      vary: function (r) {
        var t = r(6), names = ["cooking", "computers", "sport", "study", "travel", "money"];
        var pool = ["Bake the bread", "My laptop crashes", "A football match", "Revise for the exam", "The bus ticket", "Save money", "Pay for the train trip", "Cook soup", "Test the code", "A race on the road", "Training costs money", "Homework on the bus"];
        function some(n) { var out = []; while (out.length < n) { var x = pick(r, pool); if (out.indexOf(x) < 0) out.push(x); } return out; }
        var top = "var model = new ThemeModel();\nList<string> texts = [];\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\") texts.Add(line);\n";
        function out(xs) { return xs.map(function (x) { return count(x)[t] + " " + x; }).concat(["calls: 1"]).join("\n"); }
        var sets = [some(3), some(4), some(2)];
        return { prompt: "Send every text in one call. For each, print the number at place " + t + " of its vector (" + names[t] + "), a space and the text. Then print `calls: ` and `model.Calls`.",
          label: "place " + t + " of each vector", params: [String(t)],
          starter: top + LIB,
          cases: sets.map(function (xs) { return { stdin: xs.join("\n"), out: out(xs) }; }),
          rules: [uses(/GenerateAsync\s*\(/, "Send the list with GenerateAsync.")],
          hint: "var made = await model.GenerateAsync(texts); then made[i].Vector.Span[" + t + "] belongs to texts[i].",
          answer: top + "var made = await model.GenerateAsync(texts);\nfor (int i = 0; i < texts.Count; i++)\n    Console.WriteLine($\"{made[i].Vector.Span[" + t + "]} {texts[i]}\");\nConsole.WriteLine($\"calls: {model.Calls}\");" + LIB };
      } },
    "t3b-rank": { title: "The nearest, above a floor", lesson: "T3.4", concepts: ["emb-nearest"], kind: "write",
      vary: function (r) {
        var names = ["soup", "bus", "race", "exam", "rent"], n = 1 + r(3), vecs = [[4, 1, 0], [0, 3, 1], [1, 0, 5], [2, 2, 1], [1, 4, 4]], start = r(5);
        var notes = names.map(function (x, i) { return [x, vecs[(i + start) % 5]]; });
        var top = "var notes = new Dictionary<string, float[]>\n{\n" + notes.map(function (x) { return "    [\"" + x[0] + "\"] = [" + x[1].join(", ") + "]"; }).join(",\n") + "\n};\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    float[] question = [.. line.Split(' ').Select(float.Parse)];\n";
        function out(q) { var s = notes.map(function (x) { return [x[0], cosine(q, x[1])]; }).filter(function (x) { return x[1] >= 0.6; }); s.sort(function (a, b) { return b[1] - a[1]; }); return s.slice(0, n).map(function (x) { return x[0]; }).join(" ") || "nothing"; }
        var qs = [[[5, 1, 0], [0, 0, 1]], [[0, 5, 2], [-1, -1, -1]], [[1, 5, 9], [7, 1, 2], [0, 0, 0]]];
        var single = n === 1;
        return { prompt: "Each line is a question's vector. Print the names of the nearest " + (single ? "note" : n + " notes") + " with a cosine of at least 0.6" + (single ? "" : ", nearest first, with spaces between") + ". When there is none, print `nothing`.",
          label: "the top " + n + ", at least 0.6", params: [String(n)],
          starter: top + "\n}" + COSINE,
          cases: qs.map(function (q) { return { stdin: q.map(function (x) { return x.join(" "); }).join("\n"), out: q.map(out).join("\n") }; }),
          hint: "notes.Select(n => (n.Key, Score: Cosine(question, n.Value))).Where(h => h.Score >= 0.6f).OrderByDescending(h => h.Score).Take(" + n + ")",
          answer: top + "    var hits = notes\n        .Select(n => (Name: n.Key, Score: Cosine(question, n.Value)))\n        .Where(h => h.Score >= 0.6f)\n        .OrderByDescending(h => h.Score)\n        .Take(" + n + ")\n        .Select(h => h.Name)\n        .ToList();\n    Console.WriteLine(hits.Count == 0 ? \"nothing\" : string.Join(\" \", hits));\n}" + COSINE };
      } }
  } });

  /* ================================================================
     T3.5 A search over your notes
     ================================================================ */
  K.add({ concepts: {
    "emb-index": { name: "An index of notes", lesson: "T3.5", about: "one vector a note, made once, saved in a file and searched many times" },
    "emb-update": { name: "Only what changed", lesson: "T3.5", about: "a fingerprint of each text, so only new and changed notes are embedded" },
    "emb-both": { name: "Words and meaning together", lesson: "T3.5", about: "where plain words win, and joining two rankings" }
  } });

  var INDEX = C`

record Note(string Id, string Text);
record Hit(Note Note, float Score);

class NoteIndex(IEmbeddingGenerator<string, Embedding<float>> generator)
{
    readonly List<(Note Note, ReadOnlyMemory<float> Vector)> entries = [];

    public async Task AddAsync(IReadOnlyList<Note> notes)
    {
        var made = await generator.GenerateAsync(notes.Select(n => n.Text));
        for (int i = 0; i < notes.Count; i++) entries.Add((notes[i], made[i].Vector));
    }

    public async Task<List<Hit>> SearchAsync(string question, int top = 3, float floor = 0.5f)
    {
        ReadOnlyMemory<float> vector = await generator.GenerateVectorAsync(question);
        return [.. entries
            .Select(e => new Hit(e.Note, TensorPrimitives.CosineSimilarity(vector.Span, e.Vector.Span)))
            .Where(hit => hit.Score >= floor)
            .OrderByDescending(hit => hit.Score)
            .Take(top)];
    }
}`;
  var PRINT = C`static string Fingerprint(string text) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)))[..12];`;

  lesson("T3.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A search by meaning needs a vector for every note. Making one costs a call to a model: time, and perhaps money.",
        "Do that for every note at every search, and the search gets slower with each note you write."
      ] },
      run("every", "three questions, and the notes embedded three times", C`var model = new ThemeModel();
string[] notes = ["Bread needs an hour to rise.", "The match starts at three.", "Revise before the exam.", "My laptop screen is black."];

foreach (string question in new[] { "bake a loaf", "team training", "homework" })
{
    var made = await model.GenerateAsync(notes);
    var vector = await model.GenerateVectorAsync(question);
    int best = Enumerable.Range(0, notes.Length).MaxBy(i => TensorPrimitives.CosineSimilarity(vector.Span, made[i].Vector.Span));
    Console.WriteLine($"{question}: {notes[best]}");
}
Console.WriteLine($"{model.Texts} texts embedded");` + LIB_COS),
      { ul: [
        "The notes had not changed. Their vectors were the same each time.",
        "So make them once and keep them. A set of notes made ready to be searched is an **index**, like the one at the back of a book.",
        "`TensorPrimitives` has joined the small library, with the real one's name. The model is still T3.4's stand-in, and what was said there still holds: it shows the code, not how good a real model is."
      ] },
      page("Core idea"),
      run("index", "index once, search many times", C`var model = new ThemeModel();
var index = new NoteIndex(model);
await index.AddAsync(
[
    new Note("bread", "Bread needs an hour to rise."),
    new Note("match", "The match starts at three."),
    new Note("exam", "Revise before the exam."),
    new Note("bus", "The bus to the exam costs two pounds.")
]);
Console.WriteLine($"{model.Texts} texts embedded");

foreach (string question in new[] { "bake a loaf", "study for a test", "the cat next door" })
{
    List<Hit> hits = await index.SearchAsync(question);
    Console.WriteLine($"{question}: {(hits.Count == 0 ? "nothing close" : string.Join(", ", hits.Select(h => $"{h.Note.Id} {h.Score:F2}")))}");
}
Console.WriteLine($"{model.Texts} texts embedded");` + INDEX + LIB_COS),
      { ul: [
        "`AddAsync` sends all the texts in one call and keeps each note beside its vector.",
        "`SearchAsync` embeds one short text, the question. Then it scores every note, drops those under the floor, and takes the nearest few.",
        "Scoring every note is a **linear search** (12.3). For a few thousand notes that is quick, and it misses nothing."
      ] },
      page("Rules"),
      { table: { head: ["What an index keeps", "What it is for"], rows: [
        ["the note's **id**", "to find the note again. An id stays when the title changes"],
        ["a **fingerprint** of its text", "to see whether the text has changed since"],
        ["its **vector**", "to score it"],
        ["the **model's name**, once", "a new model makes every vector useless (T3.4)"]
      ] } },
      { table: { head: ["What happened", "What to do"], rows: [
        ["a note is new, or its fingerprint differs", "embed it"],
        ["its fingerprint is the same", "keep the vector you have"],
        ["the note is gone", "remove its entry, or a search will offer it"],
        ["the model's name differs", "embed every note again"]
      ] } },
      { ul: [ "The notes are the truth. The index is made from them, and can be thrown away and made again at any time.", "Make the fingerprint from the very text you send to the model. If you start to put the title in front, every fingerprint changes and every note is embedded again, which is right.", "A setting that changes the vectors, such as `Dimensions`, counts as another model. Save it with the name." ] },
      run("hash", "a short text that stands for a long one", C`using System.Security.Cryptography;
using System.Text;

foreach (string text in new[] { "Bread needs an hour to rise.", "Bread needs an hour to rise.", "Bread needs two hours to rise." })
    Console.WriteLine($"{Fingerprint(text)}  {text}");

` + PRINT),
      { ul: [
        "A **hash** turns any text into a number of a fixed size (12.10). The same text always gives the same one.",
        "`SHA256` is made so that, in practice, two different texts never share one. Twelve characters of it are plenty here."
      ] },
      page("Variations"),
      { h: "Keep it in a file" },
      run("save", "the second start embeds no notes", C`using System.Text.Json;

var first = new ThemeModel();
string[] texts = ["Bread needs an hour to rise.", "The match starts at three."];
var made = await first.GenerateAsync(texts);
var index = new Saved("themes-1", [.. texts.Select((t, i) => new Entry(t, made[i].Vector.ToArray()))]);

string temporary = "index.json.tmp";
await File.WriteAllTextAsync(temporary, JsonSerializer.Serialize(index));
File.Move(temporary, "index.json", overwrite: true);

// later, in another run
var model = new ThemeModel();
Saved again = JsonSerializer.Deserialize<Saved>(await File.ReadAllTextAsync("index.json"))!;
var question = await model.GenerateVectorAsync("a race");
var best = again.Entries.MaxBy(e => TensorPrimitives.CosineSimilarity(question.Span, e.Vector))!;
Console.WriteLine($"{best.Text} ({again.Entries.Count} notes, {model.Texts} text embedded)");

record Entry(string Text, float[] Vector);
record Saved(string Model, List<Entry> Entries);` + LIB_COS),
      { ul: [
        "JSON keeps a `float` exactly: what you read is what you wrote.",
        "**Write to a second file, then move it over the first.** If the program stops half-way, the old index is still whole.",
        "An index says a lot about the notes. Keep it where the notes are, and treat it as just as private."
      ] },
      { h: "Embed only what changed" },
      run("changed", "compare fingerprints, then make one call", C`using System.Security.Cryptography;
using System.Text;

var model = new ThemeModel();
Dictionary<string, Entry> index = [];

await UpdateAsync([new("bread", "Bread needs an hour to rise."), new("match", "The match starts at three."), new("bus", "The bus is late.")]);
await UpdateAsync([new("bread", "Bread needs two hours to rise."), new("match", "The match starts at three."), new("exam", "Revise.")]);
await UpdateAsync([new("bread", "Bread needs two hours to rise."), new("match", "The match starts at three."), new("exam", "Revise.")]);

async Task UpdateAsync(List<Note> notes)
{
    int before = model.Texts;
    List<Note> stale = [.. notes.Where(n => !index.TryGetValue(n.Id, out Entry? e) || e.Hash != Fingerprint(n.Text))];
    List<string> gone = [.. index.Keys.Except(notes.Select(n => n.Id))];

    if (stale.Count > 0)
    {
        var made = await model.GenerateAsync(stale.Select(n => n.Text));
        for (int i = 0; i < stale.Count; i++)
            index[stale[i].Id] = new Entry(Fingerprint(stale[i].Text), made[i].Vector.ToArray());
    }
    foreach (string id in gone) index.Remove(id);
    Console.WriteLine($"{model.Texts - before} embedded, {gone.Count} removed, {index.Count} in the index");
}

` + PRINT + C`

record Note(string Id, string Text);
record Entry(string Hash, float[] Vector);` + LIB_COS),
      { ul: [
        "First run: everything is new. Second: one changed, one new, one gone. Third: nothing to do, and no call at all.",
        "The vectors are made **before** the index is touched. When the call fails, the old index is still good."
      ] },
      { h: "Narrow it down first" },
      run("filter", "a rule about facts is a Where, not a vector", C`var model = new ThemeModel();
Note[] notes =
[
    new("Biology", new DateOnly(2026, 11, 3), "Revise the cell for the test."),
    new("Biology", new DateOnly(2026, 9, 14), "Homework: draw a leaf."),
    new("Maths", new DateOnly(2026, 11, 5), "Test on vectors on Monday.")
];
var made = await model.GenerateAsync(notes.Select(n => n.Text));
var question = await model.GenerateVectorAsync("what do I study for the test");

var hits = notes
    .Select((note, i) => (Note: note, Vector: made[i].Vector))
    .Where(x => x.Note.Subject == "Biology" && x.Note.Date >= new DateOnly(2026, 10, 1))
    .OrderByDescending(x => TensorPrimitives.CosineSimilarity(question.Span, x.Vector.Span));
foreach (var hit in hits) Console.WriteLine(hit.Note.Text);

record Note(string Subject, DateOnly Date, string Text);` + LIB_COS),
      { ul: [ "\"Biology notes since October\" is exact. A model would only guess at it. Filter first, then rank what is left." ] },
      { h: "Where words work better" },
      run("words", "a code, a name, a word the model does not know", C`var model = new ThemeModel();
var index = new NoteIndex(model);
Note[] notes =
[
    new("bread", "Bread needs an hour to rise."),
    new("error", "CS1503: the wrong type was passed to a method."),
    new("tutor", "Mrs Okafor: room 12 on Tuesday.")
];
await index.AddAsync(notes);

foreach (string question in new[] { "loaf", "CS1503", "Okafor" })
{
    var meaning = await index.SearchAsync(question);
    var words = notes.Where(n => n.Text.Contains(question, StringComparison.OrdinalIgnoreCase));
    Console.WriteLine($"{question}: meaning [{string.Join(" ", meaning.Select(h => h.Note.Id))}], words [{string.Join(" ", words.Select(n => n.Id))}]");
}` + INDEX + LIB_COS),
      { ul: [
        "A real model gives `CS1503` **some** vector, but perhaps one just as near to `CS1061`. For codes, names, numbers and quotes, the letters are the point.",
        "Words win when the reader knows how the note put it. Meaning wins when they do not."
      ] },
      { h: "Use both" },
      run("both", "join two rankings by place, not by score", C`string[] byMeaning = ["bread", "soup", "match"];
string[] byWords = ["error", "soup"];

var points = new Dictionary<string, double>();
foreach (string[] ranking in new[] { byMeaning, byWords })
    for (int place = 0; place < ranking.Length; place++)
        points[ranking[place]] = points.GetValueOrDefault(ranking[place]) + 1.0 / (60 + place + 1);

foreach (var (id, score) in points.OrderByDescending(p => p.Value))
    Console.WriteLine($"{id} {score:F4}");`),
      { ul: [
        "A cosine and a count of words cannot be added: they are not on the same scale. Their **places** can.",
        "Each list gives `1 / (60 + place)` points, where the first place is 1, and the points are added up. This is **reciprocal rank fusion**. The 60 is the usual choice; it stops first place from deciding everything.",
        "`soup` was second in both lists, and beats the two that were first in one."
      ] },
      { h: "The real library" },
      cs("a cache in front of the model: Microsoft.Extensions.AI 11.1.0, run in a scratch project", C`using Microsoft.Extensions.AI;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

var model = new CountingModel();
IDistributedCache cache = new MemoryDistributedCache(Options.Create(new MemoryDistributedCacheOptions()));
IEmbeddingGenerator<string, Embedding<float>> generator = new EmbeddingGeneratorBuilder<string, Embedding<float>>(model)
    .UseDistributedCache(cache)
    .Build();

await generator.GenerateAsync(["bake a loaf", "team training"]);
await generator.GenerateAsync(["bake a loaf", "homework"]);
Console.WriteLine(string.Join(", ", model.Asked));

class CountingModel : IEmbeddingGenerator<string, Embedding<float>>
{
    public List<string> Asked { get; } = [];

    public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
    {
        var made = new GeneratedEmbeddings<Embedding<float>>();
        foreach (string value in values)
        {
            Asked.Add(value);
            made.Add(new Embedding<float>(new float[] { value.Length, 1 }));
        }
        return Task.FromResult(made);
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "bake a loaf, team training, homework"),
      { ul: [
        "The cache keeps the vector of every text it has seen. The second call sent only the new text. It is a wrapper round a client, as in T3.1.",
        "This cache lives in memory and is lost at the end. `IDistributedCache` also has versions that last, in a database or on a server. The package here is `Microsoft.Extensions.Caching.Memory`.",
        "A cache saves calls. It does not know that a note was deleted, so it does not replace an index.",
        "**Nor does it notice a new model.** It looks a text up by the text and the call's options. Give a lasting cache another model and it hands back the old one's vectors (tried in the same project), unless the model's name is in the options (`ModelId`). Start a new cache with a new model."
      ] },
      page("Under the hood"),
      run("size", "one vector of 1,000 numbers, two ways to keep it", C`using System.Runtime.InteropServices;
using System.Text.Json;

float[] vector = [.. Enumerable.Range(0, 1000).Select(i => (i * 7919 % 1000 - 500) / 997f)];
byte[] raw = MemoryMarshal.AsBytes(vector.AsSpan()).ToArray();
Console.WriteLine($"as bytes: {raw.Length}");
Console.WriteLine($"as JSON:  {JsonSerializer.Serialize(vector).Length}");

float[] back = MemoryMarshal.Cast<byte, float>(raw).ToArray();
Console.WriteLine(back.SequenceEqual(vector));

int notes = 5000;
Console.WriteLine($"{notes} notes: {(long)notes * raw.Length / 1_000_000} MB, {(long)notes * vector.Length / 1_000_000} million multiplications a search");`),
      { ul: [
        "Five million multiplications take a modern processor a few thousandths of a second. JSON is easy to look at; bytes, in a file or a database's BLOB column, are smaller and faster to read.",
        "With millions of notes that is no longer so. A **vector database** then keeps a map of near neighbours and looks at a small part. It is much faster, and now and then it misses a good one.",
        "`Microsoft.Extensions.VectorData` is the .NET interface in front of such stores, as `IChatClient` is in front of models."
      ] },
      page("Pitfalls"),
      { h: "The await left out — CS1061" },
      run("pit-await", "a Task has no Count", C`var index = new NoteIndex(new ThemeModel());
await index.AddAsync([new Note("bread", "Bread needs an hour to rise.")]);
var hits = index.SearchAsync("loaf");
Console.WriteLine(hits.Count);` + INDEX + LIB_COS),
      "`var hits = await index.SearchAsync(\"loaf\");`",
      { h: "Half an index — JsonException" },
      run("pit-half", "the program was closed while it was writing", C`using System.Text.Json;

string saved = """{"Model":"themes-1","Entries":[{"Text":"Bread","Vector":[1,0,""";
Saved index = JsonSerializer.Deserialize<Saved>(saved)!;
Console.WriteLine(index.Entries.Count);

record Entry(string Text, float[] Vector);
record Saved(string Model, List<Entry> Entries);`),
      "Write to a second file and move it. And when reading, catch `JsonException` and make the index again: nothing is lost, for the notes are the truth.",
      { h: "GetHashCode as a fingerprint" },
      "`text.GetHashCode()` looks right and works all day. But .NET gives a string another number each time the program **starts**. So after every start all notes look changed, and all are embedded again. Use `SHA256`, which never varies.",
      { h: "The note was deleted, the entry was not" },
      run("pit-gone", "a search that offers what is no longer there", C`var index = new NoteIndex(new ThemeModel());
Dictionary<string, string> notes = new() { ["match"] = "The match starts at three.", ["race"] = "The race is on Sunday." };
await index.AddAsync([.. notes.Select(n => new Note(n.Key, n.Value))]);
notes.Remove("race");

foreach (Hit hit in await index.SearchAsync("training for a race"))
    Console.WriteLine(notes[hit.Note.Id]);` + INDEX + LIB_COS),
      "`KeyNotFoundException`. Remove entries when you update. Also use `TryGetValue` here: a note can vanish between the update and the click.",
      { h: "A new model, an old index" },
      "You change the model's name in the settings. The vectors in the file are still the old model's. If the new ones are equally long, every search returns nonsense with no error. Save the model's name in the index, compare it when you load, and start again when it differs.",
      page("Choosing"),
      { table: { head: ["Search", "Good when", "The price"], rows: [
        ["words (`Contains`)", "names, codes, numbers, exact phrases", "none; misses other wordings"],
        ["words, weighted (TF-IDF, a full-text index)", "many notes, and the reader uses the note's words", "none; still about spelling (PB3.8)"],
        ["meaning", "questions in the reader's own words", "a model, an index to keep up to date"],
        ["both, joined by place", "a search box where people type anything", "two searches and a little code"]
      ] } },
      { ul: [ "Begin with words. Write down ten searches that failed. If they failed because of other wording, add meaning." ] },
      page("Connections"),
      { ul: [ "**Back:** T3.4 vectors and cosine; 11.1 files; 11.2 JSON; 12.10 hashing; T1.8 indexes in a database, the same idea. PB3.8 does it in Python, with weighted words.", "**Next:** T3.6 a model with no network, so that nothing leaves the machine; T3.10 cutting long notes into pieces, and measuring the search; T3.11 answers from what was found.", "**Project:** *Semantic search over your notes*, in Rider, at the end of this part." ] },
      page("Good practice"),
      { ul: [ "Show the note's own words with each hit, so the reader can judge.", "Say \"nothing close\" when that is so.", "Update the index when a note is saved, or at the start. Do not make a search wait for it.", "Keep a list of real searches with the note each should find. Run it after every change (T3.12)." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Index, then ask*, *Only what changed* and *Two rankings, one list*." ] },
      page("Quick reference"),
      run("qr", "index, search, floor", C`var index = new NoteIndex(new ThemeModel());
await index.AddAsync([new Note("bread", "Bread needs an hour."), new Note("bus", "The bus is late.")]);
List<Hit> hits = await index.SearchAsync("a journey by train", top: 1);
Console.WriteLine(hits.Count == 0 ? "nothing close" : hits[0].Note.Id);` + INDEX + LIB_COS),
      { ul: [ "An entry: id, fingerprint, vector. Once for the index: the model's name.", "New or changed: embed. Same: keep. Gone: remove. New model: everything again.", "`Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)))`.", "Save: write `index.json.tmp`, then `File.Move(temporary, path, overwrite: true)`.", "Words and meaning: add `1.0 / (60 + place)` from each list." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS1061", "a property asked of a Task: await it", "Pitfalls"], ["JsonException", "the file is cut short: make the index again", "Pitfalls"], ["KeyNotFoundException", "the index still holds a deleted note", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var model = new ThemeModel();
var index = new NoteIndex(model);
await index.AddAsync([new Note("a", "bread"), new Note("b", "bus"), new Note("c", "exam")]);
await index.SearchAsync("loaf");
await index.SearchAsync("loaf");
Console.WriteLine($"{model.Calls} calls, {model.Texts} texts");` + INDEX + LIB_COS, why: "Three notes in one call, then one text for each of two questions; nothing here remembers a question.", concepts: ["emb-index"] },
        { id: "p2", src: C`var index = new Dictionary<string, string> { ["a"] = "H1", ["b"] = "H2", ["c"] = "H3" };
var notes = new Dictionary<string, string> { ["a"] = "H1", ["b"] = "H9", ["d"] = "H4" };
Console.WriteLine(string.Join(" ", notes.Where(n => index.GetValueOrDefault(n.Key) != n.Value).Select(n => n.Key)));
Console.WriteLine(string.Join(" ", index.Keys.Except(notes.Keys)));`, why: "b has another fingerprint and d is new, so both are embedded; c is no longer a note.", concepts: ["emb-update"] },
        { id: "p3", src: C`string[] meaning = ["x", "y", "z"], words = ["z", "y"];
var points = new Dictionary<string, int>();
foreach (string[] ranking in new[] { meaning, words })
    for (int place = 0; place < ranking.Length; place++)
        points[ranking[place]] = points.GetValueOrDefault(ranking[place]) + 3 - place;
Console.WriteLine(string.Join(" ", points.OrderByDescending(p => p.Value).Select(p => $"{p.Key}{p.Value}")));`, why: "With 3, 2 and 1 points for a place: x has 3, y has 2 + 2, z has 1 + 3. The sort leaves equals in the order they came.", concepts: ["emb-both"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the same text gives the same fingerprint on every day.", src: C`using System.Security.Cryptography;
using System.Text;

string text = "Revise.";
Console.WriteLine(Convert.ToHexString(@@.HashData(Encoding.UTF8.GetBytes(text)))[..6]);`, out: "6BD32C", answer: "SHA256", concepts: ["emb-update"] },
        { id: "f2", q: "Fill the gap so that a far note is not offered.", src: C`var scores = new Dictionary<string, float> { ["bread"] = 0.93f, ["soup"] = 0.71f, ["bus"] = 0.12f };
var hits = scores.@@(s => s.Value >= 0.5f).OrderByDescending(s => s.Value).Take(3);
Console.WriteLine(string.Join(" ", hits.Select(h => h.Key)));`, out: "bread soup", answer: "Where", concepts: ["emb-index"] }
      ],
      bug: [
        { id: "b1", q: "The two best hits should be `race match`.", src: C`var scores = new Dictionary<string, float> { ["bus"] = 0.55f, ["match"] = 0.81f, ["soup"] = 0.61f, ["race"] = 0.97f };
var hits = scores.Where(s => s.Value >= 0.5f).Take(2).OrderByDescending(s => s.Value);
Console.WriteLine(string.Join(" ", hits.Select(h => h.Key)));`, out: "race match", fixedText: "sort, then take", why: "`Take(2)` took the first two it met, and only those were sorted. Sort all of them first, then take two.", concepts: ["emb-index"] },
        { id: "b2", q: "The second update changes nothing, so it should print `3 texts`.", src: C`var model = new ThemeModel();
Dictionary<string, string> seen = [];
Dictionary<string, string> notes = new() { ["a"] = "bread", ["b"] = "bus", ["c"] = "exam" };
for (int update = 0; update < 2; update++)
{
    List<string> stale = [.. notes.Where(n => !seen.TryGetValue(n.Key, out string? old) || old != n.Value).Select(n => n.Key)];
    await model.GenerateAsync(stale.Select(id => notes[id]));
    foreach (string id in stale) seen[id] = id;
}
Console.WriteLine($"{model.Texts} texts");` + LIB_COS, out: "3 texts", fixedText: "keeps the text", why: "It keeps the note's id where its text belongs, so every note looks changed. `seen[id] = notes[id];`", concepts: ["emb-update"] }
      ]
    },
    flashcards: [
      ["What does a search index of vectors keep for each note?", "Its id, a fingerprint of its text, and its vector. Once for the whole index: the model's name."],
      ["What does one search have to embed?", "Only the question. The notes were embedded when they were indexed."],
      ["Why keep a fingerprint of each note's text?", "To see which notes have changed, so that only those are embedded again."],
      ["Why is GetHashCode no use as a saved fingerprint?", "A string's hash code is different each time the program starts. SHA256 is always the same."],
      ["When must a whole index be made again?", "When the embedding model changes, or a setting of it that changes the vectors. Old vectors cannot be compared with new ones."],
      ["How do you save an index so that a crash cannot spoil it?", "Write to a second file, then move it over the first."],
      ["When does a search by words beat one by meaning?", "For names, codes, numbers and exact phrases, where the letters are the point."],
      ["What is reciprocal rank fusion?", "Joining rankings by place: each gives 1 / (60 + place) points to an item, and the points are added."]
    ],
    quiz: [
      { q: "An index holds 500 notes. You edit two and delete one, then update it. How many texts are embedded?", opts: ["500", "3", "2", "499"], ans: 2, why: "The two edited notes. The deleted one only leaves the index." },
      { q: "Someone searches for \"invoice 20418\" and gets every invoice but that one. The best help?", opts: ["also search by the words", "raise the number of hits", "use longer vectors", "lower the floor"], ans: 0, why: "A number is a thing to match letter by letter. Its meaning is just \"some invoice\"." },
      { q: "Why not add a cosine of 0.8 to a word count of 3?", opts: ["a cosine may be negative, and a count may not", "3 is a whole number and 0.8 is not", "adding is slower than comparing places", "they are on different scales, so one drowns the other"], ans: 3, why: "Places are on one scale in every list, so those can be joined." },
      { q: "The index file is damaged. What have you lost?", opts: ["the text of the notes that were in it", "the time it takes to make it again", "the model, which must be downloaded", "the ids and the titles of all the notes"], ans: 1, why: "An index is made from the notes. They are the truth, and it can always be made again." }
    ]
  });

  var READ_NOTES = C`List<Note> notes = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "---")
    notes.Add(new Note(line.Split(": ", 2)[0], line.Split(": ", 2)[1]));
`;
  var NOTEBOOK = C`using System.Security.Cryptography;
using System.Text;

var model = new ThemeModel();
Dictionary<string, string> notes = [];

`;
  var BYBOTH = READ_NOTES + C`
var model = new ThemeModel();
var made = await model.GenerateAsync(notes.Select(n => n.Text));
`;
  var WORDS = C`

static HashSet<string> Words(string text)
    => [.. text.ToLowerInvariant().Split([' ', '.', ',', '?', '!', ':'], StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length > 3)];

record Note(string Id, string Text);`;
  K.add({ tasks: {
    "T3.5-ask": { lesson: "T3.5", title: "Index, then ask", tier: "warm-up", minutes: 15, concepts: ["emb-index"],
      statement: ["Lines of `ID: TEXT` are notes, up to a line `---`. The lines after it are questions.", "Embed the notes once, in one call. Score with `TensorPrimitives.CosineSimilarity`. For each question print `QUESTION -> ID ID`: the nearest two notes with a score of at least 0.6, nearest first, the earlier note first when two are equal. Print `QUESTION -> nothing` when there are none.", "At the end print `C calls, T texts`, from the model's `Calls` and `Texts`."],
      starter: C`var model = new ThemeModel();
` + READ_NOTES + C`

record Note(string Id, string Text);` + LIB_COS,
      examples: [{ stdin: "bread: Bread needs an hour to rise.\nbus: The bus to the match is late.\nmatch: The match starts at three.\n---\nbake a loaf\nfootball training\nmy cat", out: "bake a loaf -> bread\nfootball training -> match bus\nmy cat -> nothing\n4 calls, 6 texts" }],
      hidden: [{ stdin: "a: exam\nb: test\nc: homework\n---\nrevise", out: "revise -> a b\n2 calls, 4 texts" }, { stdin: "trip: Pay for the train ticket\n---", out: "1 calls, 1 texts" }],
      rules: [uses(/CosineSimilarity/, "Score with TensorPrimitives.CosineSimilarity."), uses(/GenerateAsync\s*\(/, "Embed the notes with one GenerateAsync.", "batch")],
      hints: ["var made = await model.GenerateAsync(notes.Select(n => n.Text)); before the loop over questions.", "notes.Select((n, i) => (n.Id, Score: TensorPrimitives.CosineSimilarity(vector.Span, made[i].Vector.Span)))", ".Where(h => h.Score >= 0.6f).OrderByDescending(h => h.Score).Take(2). OrderByDescending keeps equals in their order."],
      answer: C`var model = new ThemeModel();
` + READ_NOTES + C`
var made = await model.GenerateAsync(notes.Select(n => n.Text));
while ((line = Console.ReadLine()) is not null && line != "")
{
    var vector = await model.GenerateVectorAsync(line);
    List<string> ids = [.. notes
        .Select((n, i) => (n.Id, Score: TensorPrimitives.CosineSimilarity(vector.Span, made[i].Vector.Span)))
        .Where(h => h.Score >= 0.6f)
        .OrderByDescending(h => h.Score)
        .Take(2)
        .Select(h => h.Id)];
    Console.WriteLine($"{line} -> {(ids.Count == 0 ? "nothing" : string.Join(" ", ids))}");
}
Console.WriteLine($"{model.Calls} calls, {model.Texts} texts");

record Note(string Id, string Text);` + LIB_COS },
    "T3.5-changed": { lesson: "T3.5", title: "Only what changed", tier: "core", minutes: 25, concepts: ["emb-update", "emb-index"],
      statement: ["Keep an index in step with a notebook. The commands are:", "`put ID TEXT` saves a note, new or changed. `del ID` deletes one. Neither touches the index or the model, and neither prints.", "`update` brings the index into step and prints `N new, C changed, R removed, K kept`. Embed only the new and changed notes, together in one call, and make no call when there are none. A note deleted and put back with the same text before an update is kept.", "At the end print `C calls, T texts`. Keep a `SHA256` fingerprint in the index, not the text."],
      starter: NOTEBOOK + PRINT + LIB_COS,
      examples: [{ stdin: "put bread Bake bread\nput bus The bus is late\nupdate\nput bread Bake a loaf\nput exam Revise\ndel bus\nupdate\nupdate", out: "2 new, 0 changed, 0 removed, 0 kept\n1 new, 1 changed, 1 removed, 0 kept\n0 new, 0 changed, 0 removed, 2 kept\n2 calls, 4 texts" }],
      hidden: [{ stdin: "update\nput a bread\nput a loaf\nput a bread\nupdate\ndel a\nput a bread\nupdate\ndel a\nupdate", out: "0 new, 0 changed, 0 removed, 0 kept\n1 new, 0 changed, 0 removed, 0 kept\n0 new, 0 changed, 0 removed, 1 kept\n0 new, 0 changed, 1 removed, 0 kept\n1 calls, 1 texts" }, { stdin: "put a one\nput b two\nput c three\nupdate\nput b deux\nput a one\ndel zzz\nupdate", out: "3 new, 0 changed, 0 removed, 0 kept\n0 new, 1 changed, 0 removed, 2 kept\n2 calls, 4 texts" }],
      rules: [uses(/Fingerprint\s*\([\s\S]*Fingerprint\s*\(/, "Compare fingerprints made with SHA256.", "hash")],
      hints: ["string[] parts = line.Split(' ', 3); then switch on parts[0]. Two dictionaries: notes (id to text) and index (id to a record with a hash and a vector).", "At update: isNew = ids of notes not in the index; changed = in both with another fingerprint; gone = index.Keys.Except(notes.Keys).ToList().", "List<string> stale = [.. isNew, .. changed]; if (stale.Count > 0) await model.GenerateAsync(stale.Select(id => notes[id])); then store each, then remove the gone ones."],
      answer: NOTEBOOK + C`Dictionary<string, Entry> index = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(' ', 3);
    switch (parts[0])
    {
        case "put": notes[parts[1]] = parts[2]; break;
        case "del": notes.Remove(parts[1]); break;
        case "update": await UpdateAsync(); break;
    }
}
Console.WriteLine($"{model.Calls} calls, {model.Texts} texts");

async Task UpdateAsync()
{
    List<string> isNew = [.. notes.Keys.Except(index.Keys)];
    List<string> changed = [.. notes.Keys.Where(id => index.TryGetValue(id, out Entry? e) && e.Hash != Fingerprint(notes[id]))];
    List<string> gone = [.. index.Keys.Except(notes.Keys)];
    List<string> stale = [.. isNew, .. changed];
    if (stale.Count > 0)
    {
        var made = await model.GenerateAsync(stale.Select(id => notes[id]));
        for (int i = 0; i < stale.Count; i++)
            index[stale[i]] = new Entry(Fingerprint(notes[stale[i]]), made[i].Vector.ToArray());
    }
    foreach (string id in gone) index.Remove(id);
    Console.WriteLine($"{isNew.Count} new, {changed.Count} changed, {gone.Count} removed, {index.Count - stale.Count} kept");
}

` + PRINT + C`

record Entry(string Hash, float[] Vector);` + LIB_COS },
    "T3.5-both": { lesson: "T3.5", title: "Two rankings, one list", tier: "stretch", minutes: 30, concepts: ["emb-both", "emb-index"],
      statement: ["Notes come as `ID: TEXT` up to `---`, then questions. Make two rankings for each question.", "**Meaning:** the notes with a cosine of at least 0.5, highest first. **Words:** the notes that share a word with the question, by how many they share, most first. The starter's `Words` gives a text's words, leaving out short ones. In both, equals stay in the order of the notes.", "Join them with `1.0 / (60 + place)`, where the first place is 1. Print `QUESTION -> ID ID ID`: at most three notes, most points first, and equals in the order of the notes. Print `nothing` when both rankings are empty."],
      starter: BYBOTH + WORDS + LIB_COS,
      examples: [{ stdin: "bread: Bread needs an hour to rise.\nerror: CS1503: the wrong type for a method.\nsoup: A soup recipe from Mrs Okafor.\ntutor: Mrs Okafor teaches in room twelve.\n---\nloaf\nCS1503\nthat recipe by Okafor\ncat", out: "loaf -> bread soup\nCS1503 -> error\nthat recipe by Okafor -> soup bread tutor\ncat -> nothing" }],
      hidden: [{ stdin: "a: The train to Leeds\nb: A bus to Hull\nc: Leeds market\nd: The road to Leeds market\n---\nLeeds market by train\nHull", out: "Leeds market by train -> a d b\nHull -> b" }, { stdin: "one: Revise history\ntwo: History homework about Rome\nthree: Rome\nfour: Exam\n---\nhomework about Rome", out: "homework about Rome -> two one three" }],
      rules: [uses(/60/, "Give 1.0 / (60 + place) points.", "points")],
      hints: ["Make each ranking a List<int> of places in notes. Meaning: Enumerable.Range(0, notes.Count).Where(…).OrderByDescending(…).ToList().", "Words: int shared = Words(question).Intersect(Words(notes[i].Text)).Count(); keep those over 0.", "double[] points = new double[notes.Count]; for each ranking, points[ranking[p]] += 1.0 / (60 + p + 1). Then take the i with points[i] > 0, highest first."],
      answer: BYBOTH + C`while ((line = Console.ReadLine()) is not null && line != "")
{
    var vector = await model.GenerateVectorAsync(line);
    float[] close = [.. made.Select(m => TensorPrimitives.CosineSimilarity(vector.Span, m.Vector.Span))];
    int[] shared = [.. notes.Select(n => Words(line).Intersect(Words(n.Text)).Count())];
    IEnumerable<int> all = Enumerable.Range(0, notes.Count);

    List<int> meaning = [.. all.Where(i => close[i] >= 0.5f).OrderByDescending(i => close[i])];
    List<int> words = [.. all.Where(i => shared[i] > 0).OrderByDescending(i => shared[i])];

    double[] points = new double[notes.Count];
    foreach (List<int> ranking in new[] { meaning, words })
        for (int p = 0; p < ranking.Count; p++)
            points[ranking[p]] += 1.0 / (60 + p + 1);

    List<string> best = [.. all.Where(i => points[i] > 0).OrderByDescending(i => points[i]).Take(3).Select(i => notes[i].Id)];
    Console.WriteLine($"{line} -> {(best.Count == 0 ? "nothing" : string.Join(" ", best))}");
}` + WORDS + LIB_COS }
  } });

  /* ================================================================
     retrieval cards for T3.5
     ================================================================ */
  K.add({ cards: {
    "t3b-texts": { title: "How many texts were embedded?", lesson: "T3.5", concepts: ["emb-index"], kind: "predict",
      vary: function (r) {
        var pool = ["bread", "bus", "exam", "race", "laptop", "money"], n = 2 + r(4), q = 1 + r(3), more = r(2), qs = ["loaf", "journey", "lesson"].slice(0, q);
        var notes = pool.slice(0, n).map(function (x) { return "new Note(\"" + x + "\", \"" + x + "\")"; });
        return { prompt: "What does this print?", label: n + " notes, " + q + " question" + (q === 1 ? "" : "s") + (more ? ", one note added" : ""), params: [],
          src: "var model = new ThemeModel();\nvar index = new NoteIndex(model);\nawait index.AddAsync([" + notes.join(", ") + "]);\n" + (more ? "await index.AddAsync([new Note(\"trip\", \"a trip\")]);\n" : "") + "foreach (string question in new[] { " + qs.map(function (x) { return "\"" + x + "\""; }).join(", ") + " })\n{\n    List<Hit> hits = await index.SearchAsync(question, top: 1);\n    Console.WriteLine($\"{question}: {(hits.Count == 0 ? \"nothing\" : hits[0].Note.Id)}\");\n}\nConsole.WriteLine($\"{model.Calls} calls, {model.Texts} texts\");" + INDEX + LIB_COS,
          hint: "AddAsync sends all its notes in one call. Each search sends one text, the question. The lists are at the end of the program." };
      } },
    "t3b-stale": { title: "New, changed, gone", lesson: "T3.5", concepts: ["emb-update"], kind: "write",
      vary: function (r) {
        var ids = ["a", "b", "c", "d", "e"], kind = ["note", "page", "card", "recipe"][r(4)];
        function set(miss, bump) { return ids.filter(function (x) { return miss.indexOf(x) < 0; }).map(function (x) { return x + "=" + x.toUpperCase() + (bump.indexOf(x) >= 0 ? 2 : 1); }); }
        var k = r(5), was = set([ids[k]], []), n1 = set([ids[(k + 1) % 5]], [ids[(k + 2) % 5]]), n2 = set([ids[k]], []);
        function out(now) {
          var o = {}, m = {}; was.forEach(function (x) { o[x[0]] = x.slice(2); }); now.forEach(function (x) { m[x[0]] = x.slice(2); });
          var e = Object.keys(m).filter(function (x) { return o[x] !== m[x]; }), g = Object.keys(o).filter(function (x) { return !(x in m); });
          return "embed: " + (e.join(" ") || "none") + "\nremove: " + (g.join(" ") || "none");
        }
        var top = "Dictionary<string, string> index = Read(Console.ReadLine() ?? \"\");\nDictionary<string, string> now = Read(Console.ReadLine() ?? \"\");\n";
        var read = "\n\nstatic Dictionary<string, string> Read(string line)\n    => line.Split(' ', StringSplitOptions.RemoveEmptyEntries).ToDictionary(x => x.Split('=')[0], x => x.Split('=')[1]);";
        return { prompt: "The first line is an index, `ID=FINGERPRINT` for each " + kind + ". The second is how they are now. Print `embed: ` and the ids that are new or changed, then `remove: ` and the ids that are gone, each in the order they came. Print `none` for an empty list.",
          label: "each " + kind + "'s fingerprint, then and now", params: [kind],
          starter: top + read,
          cases: [{ stdin: was.join(" ") + "\n" + n1.join(" "), out: out(n1) }, { stdin: was.join(" ") + "\n" + n2.join(" "), out: out(n2) }],
          hint: "now.Where(n => index.GetValueOrDefault(n.Key) != n.Value) and index.Keys.Except(now.Keys)",
          answer: top + "Show(\"embed\", now.Where(n => index.GetValueOrDefault(n.Key) != n.Value).Select(n => n.Key));\nShow(\"remove\", index.Keys.Except(now.Keys));\n\nstatic void Show(string what, IEnumerable<string> ids)\n{\n    string list = string.Join(\" \", ids);\n    Console.WriteLine($\"{what}: {(list == \"\" ? \"none\" : list)}\");\n}" + read };
      } },
    "t3b-fuse": { title: "Join two rankings", lesson: "T3.5", concepts: ["emb-both"], kind: "write",
      vary: function (r) {
        var n = 2 + r(2), c = pick(r, [60, 50, 100]);
        var sets = [["bread soup match", "error soup"], ["x y z", "z w"], ["one two three four", "three one"], ["a b", ""], ["p q r", "s q p"], ["k", "m k"]];
        var s = r(6), use = [sets[s], sets[(s + 1) % 6], ["first bus road last", "race team goal last"]];   // in the third, 1 / place alone would put another item first
        function out(p) { var pts = {}, ord = []; p.forEach(function (l) { l.split(" ").filter(Boolean).forEach(function (x, i) { if (!(x in pts)) { pts[x] = 0; ord.push(x); } pts[x] += 1 / (c + i + 1); }); }); return ord.slice().sort(function (a, b) { return pts[b] - pts[a] || ord.indexOf(a) - ord.indexOf(b); }).slice(0, n).join(" "); }
        var top = "string[] byMeaning = (Console.ReadLine() ?? \"\").Split(' ', StringSplitOptions.RemoveEmptyEntries);\nstring[] byWords = (Console.ReadLine() ?? \"\").Split(' ', StringSplitOptions.RemoveEmptyEntries);\n";
        return { prompt: "Two lines are two rankings, best first. Give `1.0 / (" + c + " + place)` points for each place, the first place being 1, and add up. Print the best " + n + " with spaces between. Equals stay in the order you first met them, the first line first.",
          label: "the best " + n + ", with " + c, params: [String(n), String(c)],
          starter: top,
          cases: use.map(function (p) { return { stdin: p.join("\n"), out: out(p) }; }),
          hint: "points[id] = points.GetValueOrDefault(id) + 1.0 / (" + c + " + i + 1); then OrderByDescending and Take(" + n + ").",
          answer: top + "var points = new Dictionary<string, double>();\nforeach (string[] ranking in new[] { byMeaning, byWords })\n    for (int i = 0; i < ranking.Length; i++)\n        points[ranking[i]] = points.GetValueOrDefault(ranking[i]) + 1.0 / (" + c + " + i + 1);\nConsole.WriteLine(string.Join(\" \", points.OrderByDescending(p => p.Value).Take(" + n + ").Select(p => p.Key)));" };
      } }
  } });

  /* ================================================================
     T3.6 Running a model inside your app
     ================================================================ */
  K.add({ concepts: {
    "onnx-file": { name: "A model as a file", lesson: "T3.6", about: "ONNX: the steps and the learnt numbers, made in Python and read in C#" },
    "onnx-run": { name: "Running a session", lesson: "T3.6", about: "InferenceSession, a tensor with a name and a shape, reading the outputs" },
    "onnx-local": { name: "What a local model gives and costs", lesson: "T3.6", about: "size, privacy, a way out when it will not load, local or hosted" }
  } });

  /* The steps and numbers of forget.onnx, which this program made on 22
     December 2026 (scikit-learn 1.10.0, skl2onnx 1.21.0): the py() listing
     below. onnx.printer gives the same Scaler and LinearClassifier. */
  var FORGET = C`{
  "input": "X", "features": 3,
  "steps": [
    { "op": "Scaler", "offset": [15.6125, 2.555, 15.83], "scale": [0.10909768, 0.5786077, 0.12346987] },
    { "op": "LinearClassifier", "weights": [1.4895744, 0.9410909, 0.49676237], "intercept": 0.48487145 }
  ]
}`;
  var NOSCALE = C`{
  "input": "X", "features": 3,
  "steps": [
    { "op": "LinearClassifier", "weights": [1.4895744, 0.9410909, 0.49676237], "intercept": 0.48487145 }
  ]
}`;
  var FS = { "forget.json": FORGET };
  function chance(row) {
    var off = [15.6125, 2.555, 15.83], sc = [0.10909768, 0.5786077, 0.12346987], w = [1.4895744, 0.9410909, 0.49676237], s = 0.48487145;
    for (var i = 0; i < 3; i++) s += (row[i] - off[i]) * sc[i] * w[i];
    return 1 / (1 + Math.exp(-s));
  }
  var ONNX = C`

// ---- a small library: the same names as Microsoft.ML.OnnxRuntime ----
class OnnxRuntimeException(string message) : Exception(message);

class Tensor<T>(Memory<T> memory, ReadOnlySpan<int> dimensions)
{
    readonly int[] shape = dimensions.ToArray();
    public ReadOnlySpan<int> Dimensions => shape;
    public Memory<T> Buffer { get; } = memory;
    public T this[params int[] place]
    {
        get
        {
            int at = 0;
            for (int i = 0; i < shape.Length; i++) at = at * shape[i] + place[i];
            return Buffer.Span[at];
        }
    }
}

class DenseTensor<T> : Tensor<T>
{
    public DenseTensor(Memory<T> memory, ReadOnlySpan<int> dimensions) : base(memory, dimensions)
    {
        int product = 1;
        foreach (int size in dimensions) product *= size;
        if (memory.Length != product) throw new ArgumentException($"Length of memory ({memory.Length}) must match product of dimensions ({product}).");
    }
}

class NamedOnnxValue(string name, object value)
{
    public string Name { get; } = name;
    public static NamedOnnxValue CreateFromTensor<T>(string name, Tensor<T> value) => new(name, value);
    public Tensor<T> AsTensor<T>() => (value as Tensor<T>)!;
    public IEnumerable<T> AsEnumerable<T>() => AsTensor<T>().Buffer.ToArray();
}

class OutputValues : List<NamedOnnxValue>, IDisposable { public void Dispose() { } }

record NodeMetadata(Type ElementType, int[] Dimensions);

// it plays two kinds of step, read from a JSON file; the real one plays many more, from an .onnx file
class InferenceSession : IDisposable
{
    record Step(string Op, float[] Offset, float[] Scale, float[] Weights, float Intercept);
    record ModelFile(string Input, int Features, List<Step> Steps);
    readonly ModelFile model;

    public InferenceSession(string path)
    {
        if (!File.Exists(path)) throw new OnnxRuntimeException($"[ErrorCode:NoSuchFile] Load model from {path} failed:Load model {path} failed. File doesn't exist");
        model = System.Text.Json.JsonSerializer.Deserialize<ModelFile>(File.ReadAllText(path), System.Text.Json.JsonSerializerOptions.Web)!;
    }

    public IReadOnlyDictionary<string, NodeMetadata> InputMetadata => new Dictionary<string, NodeMetadata> { [model.Input] = new(typeof(float), [-1, model.Features]) };
    public IReadOnlyDictionary<string, NodeMetadata> OutputMetadata => new Dictionary<string, NodeMetadata> { ["label"] = new(typeof(long), [-1]), ["probabilities"] = new(typeof(float), [-1, 2]) };

    public OutputValues Run(IReadOnlyCollection<NamedOnnxValue> inputs)
    {
        NamedOnnxValue given = inputs.First();
        if (given.Name != model.Input) throw new OnnxRuntimeException($"[ErrorCode:InvalidArgument] Input name: '{given.Name}' is not in the metadata");
        Tensor<float> x = given.AsTensor<float>() ?? throw new OnnxRuntimeException("[ErrorCode:InvalidArgument] Tensor element data type is not the expected Float");
        if (x.Dimensions.Length != 2) throw new OnnxRuntimeException($"[ErrorCode:InvalidArgument] Invalid rank for input: X Got: {x.Dimensions.Length} Expected: 2");
        if (x.Dimensions[1] != model.Features) throw new OnnxRuntimeException($"[ErrorCode:InvalidArgument] Got invalid dimensions for input: X index: 1 Got: {x.Dimensions[1]} Expected: {model.Features}");

        int rows = x.Dimensions[0];
        long[] labels = new long[rows];
        float[] chances = new float[rows * 2];
        for (int r = 0; r < rows; r++)
        {
            float[] row = [.. Enumerable.Range(0, model.Features).Select(c => x[r, c])];
            foreach (Step step in model.Steps)
            {
                if (step.Op == "Scaler")
                {
                    row = [.. row.Select((v, i) => (v - step.Offset[i]) * step.Scale[i])];
                    continue;
                }
                float score = step.Intercept + row.Select((v, i) => v * step.Weights[i]).Sum();
                chances[r * 2 + 1] = 1 / (1 + MathF.Exp(-score));
                chances[r * 2] = 1 / (1 + MathF.Exp(score));
                labels[r] = score > 0 ? 1 : 0;
            }
        }
        return [NamedOnnxValue.CreateFromTensor("label", new DenseTensor<long>(labels, [rows])), NamedOnnxValue.CreateFromTensor("probabilities", new DenseTensor<float>(chances, [rows, 2]))];
    }

    public void Dispose() { }
}
// ---- end of the small library ----`;

  lesson("T3.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A provider's model needs a network, a key and money for each call, and the user's text goes to another company.",
        "Many jobs are smaller than that. \"Will I have forgotten this card?\" is one yes or no from three numbers.",
        "A small model for such a job fits in a file beside your app. It answers in well under a millisecond, offline, and nothing leaves the machine.",
        "People train such models in Python (PB2.2). Your app is in C#. **ONNX** is a file format that joins the two, and **ONNX Runtime** is the library that runs the file."
      ] },
      call("info", "What runs here, and what does not", [
        "ONNX Runtime is not in the app. So the programs end with a small library again: the real names, playing a model from a JSON file, `forget.json`.",
        "Its steps and numbers are those of a real file, `forget.onnx`, made by the Python below. The real library gave the same answers to four decimal places.",
        "The data it learned from was **made up**, by a rule with some chance in it. It shows how to run a model. It says nothing about anybody's memory."
      ]),
      page("Core idea"),
      py("train once, in Python, and write the file (run on 22 December 2026)", C`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from skl2onnx import to_onnx

rng = np.random.default_rng(7)
n = 400
days = rng.integers(0, 31, n)      # since you last saw the card
lapses = rng.integers(0, 6, n)     # times forgotten before
seconds = rng.integers(2, 31, n)   # the last answer took this long
z = 0.16 * days + 0.55 * lapses + 0.05 * seconds - 4.4
forgot = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(np.int64)
X = np.column_stack([days, lapses, seconds]).astype(np.float32)

model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, forgot)
onnx_model = to_onnx(model, X[:1], options={"zipmap": False})
with open("forget.onnx", "wb") as f:
    f.write(onnx_model.SerializeToString())

rows = np.array([[2, 0, 4], [12, 3, 9], [28, 5, 20]], dtype=np.float32)
print(model.predict(rows))
print(model.predict_proba(rows)[:, 1].round(4))`),
      txt("what it printed; the file is 484 bytes", "[0 0 1]\n[0.021  0.4307 0.9835]"),
      { ul: [
        "**Logistic regression** gives each input a weight, adds up, and squashes the sum into a chance between 0 and 1 (PB1.5).",
        "`to_onnx` writes the trained steps to a file. `zipmap: False` asks for the chances as a plain table of numbers, the easy form for C#.",
        "Keep the last two lines' output. They are how you will know that the C# is right."
      ] },
      run("run", "the same model, in C#", C`using var session = new InferenceSession("forget.json");

float[] card = [12, 3, 9];   // days since you saw it, times forgotten, seconds to answer
var input = new DenseTensor<float>(card, [1, 3]);
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", input)]);

Tensor<long> label = results.First(r => r.Name == "label").AsTensor<long>();
Tensor<float> chances = results.First(r => r.Name == "probabilities").AsTensor<float>();
Console.WriteLine($"label {label[0]}, chance of forgetting {chances[0, 1]:F4}");` + ONNX, { fs: FS }),
      { ul: [
        "`InferenceSession` reads the file and gets it ready. **Inference** means using a trained model; nothing is learned here.",
        "A **tensor** is a block of numbers with a shape. `[1, 3]` is one row of three.",
        "Each input has a **name**, chosen when the file was made. Here it is `X`.",
        "Python printed 0.4307 for this row, and so does C#."
      ] },
      cs("with the real library, only the top and the file's name differ (Microsoft.ML.OnnxRuntime 1.32.0)", C`using Microsoft.ML.OnnxRuntime;
using Microsoft.ML.OnnxRuntime.Tensors;

using var session = new InferenceSession("forget.onnx");
// … the same lines as above …`),
      txt("what it printed, run in a scratch project", "label 0, chance of forgetting 0.4307"),
      page("Rules"),
      { table: { head: ["What must agree", "For this model", "If it does not"], rows: [
        ["the input's name", "`X`", "`OnnxRuntimeException`"],
        ["the type of the numbers", "`float`, not `double`", "the compiler or an exception"],
        ["the shape", "`[rows, 3]`", "an exception"],
        ["**the order of the inputs**", "days, lapses, seconds", "no error, a wrong answer"],
        ["**what was done to them first**", "the scaling is inside the file", "no error, a wrong answer"]
      ] } },
      run("inspect", "ask the file what it wants", C`using var session = new InferenceSession("forget.json");
foreach (var (name, about) in session.InputMetadata)
    Console.WriteLine($"in:  {name}, {about.ElementType.Name} [{string.Join(", ", about.Dimensions)}]");
foreach (var (name, about) in session.OutputMetadata)
    Console.WriteLine($"out: {name}, {about.ElementType.Name} [{string.Join(", ", about.Dimensions)}]");` + ONNX, { fs: FS }),
      { ul: [
        "−1 means \"any number\": as many rows as you like. `Single` is .NET's name for `float`, and `Int64` for `long`.",
        "`probabilities` has two columns: the chance of label 0, then of label 1. They add up to 1.",
        "Nothing in the file says what the three inputs **are**. Write that down beside it."
      ] },
      page("Variations"),
      { h: "Many rows in one run" },
      run("batch", "one array, row after row", C`using var session = new InferenceSession("forget.json");
(string Front, float Days, float Lapses, float Seconds)[] cards = [("chat", 2, 0, 4), ("chien", 12, 3, 9), ("oiseau", 28, 5, 20)];

float[] numbers = [.. cards.SelectMany(c => new[] { c.Days, c.Lapses, c.Seconds })];
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(numbers, [cards.Length, 3]))]);
Tensor<float> chances = results.First(r => r.Name == "probabilities").AsTensor<float>();

for (int i = 0; i < cards.Length; i++)
    Console.WriteLine($"{cards[i].Front}: {chances[i, 1] * 100:F0}%");` + ONNX, { fs: FS }),
      { ul: [ "`chances[i, 1]` is row `i`, column 1. In memory the rows lie one after another." ] },
      { h: "Choose your own line" },
      run("threshold", "the label says 0.5; your app may not", C`using var session = new InferenceSession("forget.json");
float[] numbers = [12, 3, 9,   7, 2, 15];
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(numbers, [2, 3]))]);
Tensor<long> labels = results.First(r => r.Name == "label").AsTensor<long>();
Tensor<float> chances = results.First(r => r.Name == "probabilities").AsTensor<float>();

for (int i = 0; i < 2; i++)
    Console.WriteLine($"label {labels[i]}, {chances[i, 1]:F2}: {(chances[i, 1] >= 0.3f ? "review today" : "wait")}");` + ONNX, { fs: FS }),
      { ul: [ "`label` is 1 when that chance is over a half. If forgetting a card costs more than seeing it once too often, act sooner. PB2.3 shows how to choose the line." ] },
      { h: "Is it the same model?" },
      run("parity", "compare with what Python printed", C`using var session = new InferenceSession("forget.json");
(float[] Row, float Python)[] known = [([2, 0, 4], 0.0210f), ([12, 3, 9], 0.4307f), ([28, 5, 20], 0.9835f)];

foreach (var (row, python) in known)
{
    using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(row, [1, 3]))]);
    float here = results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1];
    Console.WriteLine($"{here:F4} {python:F4} {(MathF.Abs(here - python) < 0.0002f ? "same" : "DIFFERENT")}");
}` + ONNX, { fs: FS }),
      { ul: [
        "Put a few known rows in a test beside the model. It fails when a file is swapped, an input moves, or the scaling is lost.",
        "Allow a small difference. `float` sums end in slightly different digits on different processors."
      ] },
      { h: "The newer way to hand the numbers over" },
      cs("the same row with OrtValue: a whole program, run in a scratch project (1.32.0)", C`using Microsoft.ML.OnnxRuntime;

using var session = new InferenceSession("forget.onnx");
float[] card = [12, 3, 9];

using var input = OrtValue.CreateTensorValueFromMemory(card, [1, 3]);
using var options = new RunOptions();
using var results = session.Run(options, ["X"], [input], ["label", "probabilities"]);

long label = results[0].GetTensorDataAsSpan<long>()[0];
float chance = results[1].GetTensorDataAsSpan<float>()[1];
Console.WriteLine($"label {label}, chance of forgetting {chance:F4}");`),
      txt("what it printed", "label 0, chance of forgetting 0.4307"),
      { ul: [
        "ONNX Runtime's own guide (December 2026) recommends `OrtValue` for new code. It copies less, and `NamedOnnxValue` is to be retired one day. It still works in 1.32.0, and most examples you meet use it, so this lesson does too.",
        "Names, types, shapes and the order of the numbers matter in the same way. The outputs come in the order you asked for them, and each is one flat row: place 1 is row 0, column 1."
      ] },
      { h: "Behind an interface, with a way out" },
      run("fallback", "the app works without the file, and says so", C`foreach (string path in new[] { "forget.json", "lost.json" })
{
    IForgetting forgetting = Forgetting.Open(path);
    Console.WriteLine($"{forgetting.Source}: {(forgetting.Chance(20, 1, 6) >= 0.5f ? "review" : "wait")}");
}

interface IForgetting
{
    string Source { get; }
    float Chance(float days, float lapses, float seconds);
}

class ByModel(InferenceSession session) : IForgetting
{
    public string Source => "model";
    public float Chance(float days, float lapses, float seconds)
    {
        using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(new[] { days, lapses, seconds }, [1, 3]))]);
        return results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1];
    }
}

class ByRule : IForgetting
{
    public string Source => "rule";
    public float Chance(float days, float lapses, float seconds) => days >= 14 ? 1 : 0;
}

static class Forgetting
{
    public static IForgetting Open(string path)
    {
        try { return new ByModel(new InferenceSession(path)); }
        catch (OnnxRuntimeException e)
        {
            Console.WriteLine($"[log] {e.Message}");
            return new ByRule();
        }
    }
}` + ONNX, { fs: FS }),
      { ul: [
        "The rest of the app asks for an `IForgetting` and never sees a tensor.",
        "The three inputs are now named parameters, in one place. That is the best cure for a wrong order.",
        "The simple rule is also your **baseline**. If the model is no better than \"14 days or more\", ship the rule.",
        "`OnnxRuntimeException` covers a missing or damaged model file. On a machine the runtime has no library for, the first use throws a `TypeInitializationException` instead."
      ] },
      { h: "A model for text" },
      { ul: [ "An embedding model can be a file too, and then the search of T3.5 needs no provider. There are two more steps, one on each side of the model: text to token ids before it, and many vectors to one after it." ] },
      run("pool", "one vector for each token, one for the text", C`float[][] tokens = [[2, 0, 4], [4, 2, 2], [0, 4, 0], [9, 9, 9]];
int[] mask = [1, 1, 1, 0];   // the last place is filling, not text

float[] mean = new float[3];
for (int t = 0; t < tokens.Length; t++)
    for (int i = 0; i < mean.Length; i++)
        mean[i] += tokens[t][i] * mask[t] / mask.Sum();
Console.WriteLine(string.Join(" ", mean));`),
      { ul: [
        "Texts in one batch are filled up to the same length. The **mask** says which places are real; the filling must not count.",
        "This is **mean pooling**. Some models want something else, such as the first token's vector. The model's page says which."
      ] },
      cs("the whole of it, as an IEmbeddingGenerator: run in a scratch project with a toy model of ten tokens", C`using System.Numerics.Tensors;
using Microsoft.Extensions.AI;
using Microsoft.ML.OnnxRuntime;
using Microsoft.ML.OnnxRuntime.Tensors;
using Microsoft.ML.Tokenizers;

using IEmbeddingGenerator<string, Embedding<float>> generator = new LocalTextModel("text.onnx", "vocab.txt");
var made = await generator.GenerateAsync(["Bake a loaf", "bread", "the match"]);
Console.WriteLine($"{TensorPrimitives.CosineSimilarity(made[0].Vector.Span, made[1].Vector.Span):F2}");
Console.WriteLine($"{TensorPrimitives.CosineSimilarity(made[0].Vector.Span, made[2].Vector.Span):F2}");

class LocalTextModel(string modelPath, string vocabularyPath) : IEmbeddingGenerator<string, Embedding<float>>
{
    readonly InferenceSession session = new(modelPath);
    readonly BertTokenizer tokenizer = BertTokenizer.Create(vocabularyPath);

    public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
        => Task.Run(() => new GeneratedEmbeddings<Embedding<float>>(values.Select(v => new Embedding<float>(Embed(v)))), cancellationToken);

    float[] Embed(string text)
    {
        long[] ids = [.. tokenizer.EncodeToIds(text).Select(id => (long)id)];
        long[] mask = [.. ids.Select(_ => 1L)];
        int[] shape = [1, ids.Length];
        using var results = session.Run(
        [
            NamedOnnxValue.CreateFromTensor("input_ids", new DenseTensor<long>(ids, shape)),
            NamedOnnxValue.CreateFromTensor("attention_mask", new DenseTensor<long>(mask, shape))
        ]);
        var tokens = results[0].AsTensor<float>();   // [text, token, number]
        float[] mean = new float[tokens.Dimensions[2]];
        for (int t = 0; t < ids.Length; t++)
            for (int i = 0; i < mean.Length; i++)
                mean[i] += tokens[0, t, i] / ids.Length;
        return mean;
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() => session.Dispose();
}`),
      txt("what it printed, with a table of vectors set by hand", "0.99\n0.51"),
      { ul: [
        "It takes one text at a time, so every place in the mask is 1. `Microsoft.ML.Tokenizers` 3.0.0 cuts the text up.",
        "With a real model you need its `.onnx` file and its own vocabulary, and you must check its input names with `InputMetadata`. Some want a third input. Read its licence before you ship it.",
        "A text longer than the model's limit, often 512 tokens, usually makes the run fail. Cut it first (T3.10).",
        "The work is done on the processor, not by waiting. So `Task.Run` moves it off the caller's thread (11.4)."
      ] },
      { h: "A model server on your own machine" },
      { ul: [ "Large models are awkward to hold inside an app. A program such as **Ollama** runs them beside it, and answers on `localhost`. PB3.9 has more on local models." ] },
      cs("compiled with OllamaSharp 5.5.7, and not run: it needs Ollama and a downloaded model", C`using Microsoft.Extensions.AI;
using OllamaSharp;

string model = Environment.GetEnvironmentVariable("AI__Model") ?? throw new InvalidOperationException("Set AI__Model first.");
var ollama = new OllamaApiClient(new Uri("http://localhost:11434"), model);

IChatClient chat = ollama;
IEmbeddingGenerator<string, Embedding<float>> generator = ollama;`),
      { ul: [ "The same two interfaces again. The code of T3.1 to T3.5 does not change.", "One client has one model's name. An app that chats **and** embeds makes two clients, one for each kind of model." ] },
      page("Under the hood"),
      run("byhand", "a row, three weights and one curve", C`float[] row = [12, 3, 9];
float[] offset = [15.6125f, 2.555f, 15.83f], scale = [0.10909768f, 0.5786077f, 0.12346987f];
float[] weights = [1.4895744f, 0.9410909f, 0.49676237f];

float score = 0.48487145f;
for (int i = 0; i < row.Length; i++)
{
    float scaled = (row[i] - offset[i]) * scale[i];
    score += scaled * weights[i];
    Console.WriteLine($"{row[i],2} becomes {scaled:F2}, and adds {scaled * weights[i]:F2}");
}
Console.WriteLine($"score {score:F2}, chance {1 / (1 + MathF.Exp(-score)):F4}");`),
      { ul: [
        "The first step takes away the average and divides by the usual spread, so that days and seconds count on one scale (PB1.2). The second weighs and adds.",
        "An `.onnx` file holds a **graph**: steps, each fed by the ones before, and the numbers that were learned. This one has two steps, `Scaler` and `LinearClassifier`.",
        "A large network is the same thing with thousands of steps and millions of numbers. ONNX Runtime knows how to do each kind of step fast on this machine.",
        "The file holds no Python. That is why the app does not need it."
      ] },
      run("bytes", "a model is mostly its numbers", C`long numbers = 20_000_000;
foreach (var (kind, bytes) in new[] { ("float", 4.0), ("half", 2.0), ("byte", 1.0) })
    Console.WriteLine($"{kind,-5} {numbers * bytes / 1_000_000:F0} MB");`),
      { ul: [
        "20 million numbers is a small text model. **Quantising** stores each in fewer bits: smaller and often faster, a little less exact. Test it again afterwards.",
        "The runtime itself adds to the app: in version 1.32.0 its library is about 20 MB on Windows, 35 MB on Linux and 48 MB on a Mac with Apple silicon. That version has none for an Intel Mac."
      ] },
      page("Pitfalls"),
      { h: "double[] where float is wanted — CS1503" },
      run("pit-double", "Python's numbers are doubles by habit, and so are C#'s", C`double[] card = [12, 3, 9];
var input = new DenseTensor<float>(card, [1, 3]);
Console.WriteLine(input[0, 0]);` + ONNX),
      "Declare `float[]`, or convert: `[.. card.Select(x => (float)x)]`.",
      { h: "A shape that does not fit the numbers — ArgumentException" },
      run("pit-shape", "four numbers are not one row of three", C`float[] card = [12, 3, 9, 1];
var input = new DenseTensor<float>(card, [1, 3]);
Console.WriteLine(input[0, 0]);` + ONNX),
      { h: "The wrong name" },
      run("pit-name", "the file calls it X", C`using var session = new InferenceSession("forget.json");
try
{
    session.Run([NamedOnnxValue.CreateFromTensor("input", new DenseTensor<float>(new float[] { 12, 3, 9 }, [1, 3]))]);
}
catch (OnnxRuntimeException e) { Console.WriteLine(e.Message); }` + ONNX, { fs: FS }),
      "Read the names from `InputMetadata`, or keep them in one constant beside the file.",
      { h: "Reading an output as the wrong type — NullReferenceException" },
      run("pit-label", "the label is a long", C`using var session = new InferenceSession("forget.json");
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(new float[] { 12, 3, 9 }, [1, 3]))]);
Tensor<float> label = results.First(r => r.Name == "label").AsTensor<float>();
Console.WriteLine(label[0]);` + ONNX, { fs: FS }),
      "`AsTensor<float>()` gives null when the output holds something else, in the real library too. Here it is `AsTensor<long>()`.",
      { h: "The inputs in another order" },
      run("pit-swap", "no error, another answer", C`using var session = new InferenceSession("forget.json");
Console.WriteLine($"{Chance([12, 3, 9]):F2} {Chance([9, 3, 12]):F2} {Chance([3, 12, 9]):F2}");

float Chance(float[] row)
{
    using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(row, [1, 3]))]);
    return results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1];
}` + ONNX, { fs: FS }),
      "The second is close enough to look right. Only a test with known rows finds it.",
      { h: "The preparation left behind" },
      run("pit-scale", "classifier.json is the model without its first step", C`using var whole = new InferenceSession("forget.json");
using var half = new InferenceSession("classifier.json");
foreach (InferenceSession session in new[] { whole, half })
{
    using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(new float[] { 2, 0, 4 }, [1, 3]))]);
    Console.WriteLine($"{results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1]:F4}");
}` + ONNX, { fs: { "forget.json": FORGET, "classifier.json": NOSCALE } }),
      "The weights were learned on scaled numbers. Export the whole pipeline, so that the scaling travels with them.",
      page("Choosing"),
      { table: { head: ["", "In the app (ONNX)", "A server on your machine", "A provider"], rows: [
        ["works offline", "yes", "yes", "no"],
        ["text leaves the machine", "no", "no", "yes"],
        ["cost per call", "none", "none", "yes"],
        ["what the user needs", "a larger download", "a second program, a lot of memory", "a network"],
        ["who updates the model", "you, with a release", "the user", "the provider, perhaps without asking"],
        ["good for", "a small, fixed job; embeddings", "chat in private", "hard questions, long texts"]
      ] } },
      { ul: [ "And before all three: a rule. `days >= 14` needs no file and explains itself." ] },
      page("Connections"),
      { ul: [ "**Back:** T3.4 vectors; T3.5 the search a local model can feed; 9.1 generic types; 10.5 test doubles; 11.4 work and waiting. PB1.5 logistic regression; PB2.2 scikit-learn pipelines; PB3.9 local models and their size.", "**Next:** T3.9 what may leave the machine; T3.12 measuring whether a smaller model is good enough.", "**Try it:** PB2.9's text classifier, or your own model, through `to_onnx`." ] },
      page("Good practice"),
      { ul: [ "One session for the life of the app. Making one reads the whole file; `Run` may be called from several threads at once.", "Dispose the results of each run, and the session at the end: their memory is outside .NET's. Take the numbers you need out of the results first.", "Keep beside the file: what each input is, in order and unit; which data it learned from; how well it did; its licence.", "Only load model files you trust, as with any program you download.", "Tell the user when an answer comes from a model, and let them overrule it." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Which cards today?*, *The same as Python?* and *A rule in reserve*." ] },
      page("Quick reference"),
      run("qr", "a session, a named tensor, a result", C`using var session = new InferenceSession("forget.json");
var input = new DenseTensor<float>(new float[] { 28, 5, 20 }, [1, 3]);
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", input)]);
Console.WriteLine($"{results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1]:F2}");` + ONNX, { fs: FS }),
      { ul: [ "Python: `to_onnx(model, X[:1], options={\"zipmap\": False})`, `X` as `float32`.", "`new DenseTensor<float>(numbers, [rows, columns])`; the numbers lie row after row.", "`session.InputMetadata` and `OutputMetadata`: names, types, shapes.", "`label` is `long`, `probabilities` is `float` with a column for each label.", "Test a few rows against what Python printed." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS1503", "double[] given where float is wanted", "Pitfalls"], ["ArgumentException", "the shape and the count of numbers disagree", "Pitfalls"], ["OnnxRuntimeException", "no such file, a wrong name, or a wrong shape", "Rules"], ["NullReferenceException", "an output read as the wrong type", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var table = new DenseTensor<float>(new float[] { 1, 2, 3, 4, 5, 6 }, [2, 3]);
Console.WriteLine($"{table[0, 2]} {table[1, 0]} {table[1, 1]}");` + ONNX, why: "Two rows of three: 1 2 3, then 4 5 6. Places are counted from 0.", concepts: ["onnx-run"] },
        { id: "p2", src: C`float[] offset = [10, 2], scale = [0.5f, 1], weights = [2, -1];
float score = 1;
float[] row = [14, 5];
for (int i = 0; i < 2; i++) score += (row[i] - offset[i]) * scale[i] * weights[i];
Console.WriteLine($"{score} {(score > 0 ? 1 : 0)}");`, why: "(14 − 10) × 0.5 × 2 is 4, and (5 − 2) × 1 × −1 is −3; with the 1 to begin with, 2. Over 0 is label 1.", concepts: ["onnx-file"] },
        { id: "p3", src: C`long numbers = 50_000_000;
Console.WriteLine($"{numbers * sizeof(float) / 1_000_000} MB, {numbers * sizeof(byte) / 1_000_000} MB");`, why: "A float takes 4 bytes and a byte takes 1.", concepts: ["onnx-local"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap with the shape: two cards, three numbers each.", src: C`using var session = new InferenceSession("forget.json");
float[] numbers = [2, 0, 4, 28, 5, 20];
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(numbers, [@@]))]);
Console.WriteLine(string.Join(" ", results.First(r => r.Name == "label").AsEnumerable<long>()));` + ONNX, fs: FS, out: "0 1", answer: "2, 3", concepts: ["onnx-run"] },
        { id: "f2", q: "Fill the gap so that the app still answers when there is no model.", src: C`string answer;
try
{
    using var session = new InferenceSession("lost.json");
    answer = "by the model";
}
catch (@@)
{
    answer = "by the rule";
}
Console.WriteLine(answer);` + ONNX, out: "by the rule", answer: "OnnxRuntimeException", concepts: ["onnx-local"] }
      ],
      bug: [
        { id: "b1", q: "It should print the chance of forgetting: `0.98`.", src: C`using var session = new InferenceSession("forget.json");
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(new float[] { 28, 5, 20 }, [1, 3]))]);
Tensor<float> chances = results.First(r => r.Name == "probabilities").AsTensor<float>();
Console.WriteLine($"{chances[0, 0]:F2}");` + ONNX, fs: FS, out: "0.98", fixedText: "column 1", why: "Column 0 is the chance of label 0, remembering. Label 1's is in column 1: `chances[0, 1]`.", concepts: ["onnx-run"] },
        { id: "b2", q: "The card is `days 12, lapses 3, seconds 9`. Python printed 0.4307, so it should print `same`.", src: C`using var session = new InferenceSession("forget.json");
var card = (Seconds: 9f, Lapses: 3f, Days: 12f);
float[] row = [card.Seconds, card.Lapses, card.Days];
using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(row, [1, 3]))]);
float chance = results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1];
Console.WriteLine(MathF.Abs(chance - 0.4307f) < 0.0002f ? "same" : "different");` + ONNX, fs: FS, out: "same", fixedText: "days first", why: "The model learned from days, lapses, seconds, in that order. Any other order runs without an error and gives another answer.", concepts: ["onnx-file"] }
      ]
    },
    flashcards: [
      ["What is ONNX?", "A file format for trained models: the steps, how they join, and the learned numbers. One language writes it, another runs it."],
      ["What does an InferenceSession do?", "It loads a model file and runs it on inputs you give. It learns nothing. Make one and keep it."],
      ["What must an input tensor get right?", "Its name, its number type, its shape, and the order and meaning of the numbers."],
      ["Which two mistakes give a wrong answer and no error?", "Inputs in the wrong order, and preparation such as scaling left out of the file."],
      ["How do you prove that C# runs the same model as Python?", "Test a few known rows against the answers Python printed, allowing a very small difference."],
      ["Why export the whole pipeline and not only the classifier?", "The weights were learned on prepared numbers, so the preparation must travel with them."],
      ["What does a model in your app give you?", "It works offline, nothing leaves the machine, and a call costs nothing. You pay in download size, and you must ship updates."],
      ["What is mean pooling?", "Averaging the vectors of a text's tokens into one vector for the text, leaving out the filling that the mask marks."]
    ],
    quiz: [
      { q: "The chances from C# are plausible but never match Python's. The first thing to check?", opts: ["whether the session was disposed", "the order and the scaling of the inputs", "whether the label is a long", "the size of the model's file"], ans: 1, why: "Both mistakes run without an error. Names, types and shapes would have thrown." },
      { q: "`new DenseTensor<float>(numbers, [4, 3])` needs how many numbers?", opts: ["3", "7", "12", "43"], ans: 2, why: "Four rows of three numbers each." },
      { q: "An app tags private diary entries with a mood. Why might you choose a model in a file?", opts: ["the entries never leave the machine", "it is always better than a hosted one", "it needs no testing before a release", "it makes the app's download smaller"], ans: 0, why: "Privacy is the gain. The download grows, and quality must be measured like any other." },
      { q: "Where should the InferenceSession be made?", opts: ["inside the loop over the rows", "in each method that needs a chance", "once, when the app starts", "in Python, and then sent to C#"], ans: 2, why: "Making one reads and prepares the whole file; one session serves every call." }
    ]
  });

  var HEAD36 = C`using var session = new InferenceSession("forget.json");

`;
  K.add({ tasks: {
    "T3.6-today": { lesson: "T3.6", title: "Which cards today?", tier: "warm-up", minutes: 15, concepts: ["onnx-run"], fs: FS,
      statement: ["Each line is a card: `FRONT DAYS LAPSES SECONDS`. The model in `forget.json` wants the three numbers in that order.", "Send all the cards in **one** run. For each print `FRONT: N%`, the chance of forgetting rounded to a whole number, and add ` today` when the chance is at least 0.4. Keep the order of the lines.", "At the end print `N of M today`. With no cards, print `0 of 0 today` and do not run the model."],
      starter: HEAD36 + ONNX,
      examples: [{ stdin: "chat 2 0 4\nchien 12 3 9\noiseau 28 5 20", out: "chat: 2%\nchien: 43% today\noiseau: 98% today\n2 of 3 today" }],
      hidden: [{ stdin: "", out: "0 of 0 today" }, { stdin: "un 20 1 6\ndeux 0 5 30\ntrois 30 0 2\nquatre 7 2 15", out: "un: 44% today\ndeux: 54% today\ntrois: 64% today\nquatre: 22%\n3 of 4 today" }],
      rules: [{ id: "batch", test: function (s) { return !/[\[{]\s*1\s*,\s*3\s*[\]}]/.test(mine(s)); }, msg: "Put all the rows into one tensor of shape [rows, 3]." }],
      hints: ["Read the lines into a List<string[]> with Split(' '). The numbers: cards.SelectMany(c => c.Skip(1).Select(float.Parse)).ToArray().", "new DenseTensor<float>(numbers, [cards.Count, 3]) and the name X. When cards.Count is 0, print the last line and stop.", "var chances = results.First(r => r.Name == \"probabilities\").AsTensor<float>(); then chances[i, 1], printed as {chance * 100:F0}%."],
      answer: HEAD36 + C`List<string[]> cards = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "") cards.Add(line.Split(' '));

int today = 0;
if (cards.Count > 0)
{
    float[] numbers = [.. cards.SelectMany(c => c.Skip(1).Select(float.Parse))];
    using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(numbers, [cards.Count, 3]))]);
    Tensor<float> chances = results.First(r => r.Name == "probabilities").AsTensor<float>();
    for (int i = 0; i < cards.Count; i++)
    {
        bool now = chances[i, 1] >= 0.4f;
        if (now) today++;
        Console.WriteLine($"{cards[i][0]}: {chances[i, 1] * 100:F0}%{(now ? " today" : "")}");
    }
}
Console.WriteLine($"{today} of {cards.Count} today");` + ONNX },
    "T3.6-parity": { lesson: "T3.6", title: "The same as Python?", tier: "core", minutes: 25, concepts: ["onnx-file", "onnx-run"], fs: { "forget.json": FORGET, "classifier.json": NOSCALE },
      statement: ["Write the test that belongs beside a model file. The first line is the file's name. Each other line is a row and the chance that Python printed for it: `DAYS LAPSES SECONDS CHANCE`.", "Run the model on each row. When its chance differs from Python's by more than 0.0005, print `row N: 0.1234, Python 0.5678`, both to four places. When a line has not exactly four parts, print `row N: skipped`.", "At the end print `same model` when every row that was checked agrees and there was at least one. Otherwise print `N of M agree`, where M is the rows checked. When the file cannot be loaded, catch the `OnnxRuntimeException` and print only `no model: FILE`."],
      starter: C`string file = Console.ReadLine() ?? "";
` + ONNX,
      examples: [{ stdin: "forget.json\n2 0 4 0.0210\n12 3 9 0.4307\n28 5 20 0.9835", out: "same model" }, { stdin: "classifier.json\n2 0 4 0.0210\n28 5 20 0.9835", out: "row 1: 0.9957, Python 0.0210\nrow 2: 1.0000, Python 0.9835\n0 of 2 agree" }],
      hidden: [{ stdin: "missing.json\n2 0 4 0.0210", out: "no model: missing.json" }, { stdin: "forget.json\n9 3 12 0.4307\n12 3 9\n12 3 9 0.4310\n12 3 9 0.4400", out: "row 1: 0.3584, Python 0.4307\nrow 2: skipped\nrow 4: 0.4307, Python 0.4400\n1 of 3 agree" }, { stdin: "forget.json\n1 2", out: "row 1: skipped\n0 of 0 agree" }],
      rules: [uses(/OnnxRuntimeException/, "Catch OnnxRuntimeException for a file that will not load.", "catch")],
      hints: ["InferenceSession session; try { session = new InferenceSession(file); } catch (OnnxRuntimeException) { Console.WriteLine($\"no model: {file}\"); return; }", "float[] numbers = [.. parts.Take(3).Select(float.Parse)]; float python = float.Parse(parts[3]);", "Count row, checked and agreed apart. At the end: checked > 0 && agreed == checked ? \"same model\" : $\"{agreed} of {checked} agree\". checked is a C# keyword, so give yours another name."],
      answer: C`string file = Console.ReadLine() ?? "";
InferenceSession session;
try { session = new InferenceSession(file); }
catch (OnnxRuntimeException)
{
    Console.WriteLine($"no model: {file}");
    return;
}

int row = 0, tested = 0, agreed = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    row++;
    string[] parts = line.Split(' ');
    if (parts.Length != 4)
    {
        Console.WriteLine($"row {row}: skipped");
        continue;
    }
    float[] numbers = [.. parts.Take(3).Select(float.Parse)];
    float python = float.Parse(parts[3]);
    using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(numbers, [1, 3]))]);
    float here = results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1];
    tested++;
    if (MathF.Abs(here - python) <= 0.0005f) agreed++;
    else Console.WriteLine($"row {row}: {here:F4}, Python {python:F4}");
}
session.Dispose();
Console.WriteLine(tested > 0 && agreed == tested ? "same model" : $"{agreed} of {tested} agree");` + ONNX },
    "T3.6-reserve": { lesson: "T3.6", title: "A rule in reserve", tier: "stretch", minutes: 30, concepts: ["onnx-local", "onnx-run"], fs: FS,
      statement: ["The starter asks an `IForgetting` for the chance and for where it came from. Write `Careful`, an `IForgetting` made from a file's name, that always answers.", "It opens the file once, the first time a card needs the model, and keeps the session. When the file will not load (an `OnnxRuntimeException`), it does not try again. Then it uses the rule: a chance of 1 when days are 14 or more, else 0.", "A card the model never saw the like of, with days over 60 or any negative number, goes to the rule at once and does not need the model. `Source` is `model` or `rule`, for the last answer given, and `Opened` counts how many times it tried to open the file."],
      starter: C`var forgetting = new Careful(Console.ReadLine() ?? "");
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    float[] n = [.. line.Split(' ').Select(float.Parse)];
    float chance = forgetting.Chance(n[0], n[1], n[2]);
    Console.WriteLine($"{chance:F2} by the {forgetting.Source}");
}
Console.WriteLine($"opened {forgetting.Opened}");

interface IForgetting
{
    string Source { get; }
    float Chance(float days, float lapses, float seconds);
}` + ONNX,
      examples: [{ stdin: "forget.json\n12 3 9\n90 0 5\n28 5 20", out: "0.43 by the model\n1.00 by the rule\n0.98 by the model\nopened 1" }, { stdin: "lost.json\n12 3 9\n14 0 5", out: "0.00 by the rule\n1.00 by the rule\nopened 1" }],
      hidden: [{ stdin: "forget.json", out: "opened 0" }, { stdin: "forget.json\n-1 0 5\n90 1 1", out: "0.00 by the rule\n1.00 by the rule\nopened 0" }, { stdin: "forget.json\n60 0 2\n20 -1 5\n2 0 4", out: "1.00 by the model\n1.00 by the rule\n0.02 by the model\nopened 1" }],
      rules: [uses(/class\s+Careful\b[^{]*:\s*[^{]*\bIForgetting\b/, "Careful must be an IForgetting."), uses(/OnnxRuntimeException/, "Catch OnnxRuntimeException.", "catch")],
      hints: ["Fields: InferenceSession? session; public int Opened { get; private set; } public string Source { get; private set; } = \"rule\";", "Test the odd cards first, before the file is opened: bool strange = days > 60 || days < 0 || lapses < 0 || seconds < 0;", "if (Opened == 0) { Opened++; try { session = new InferenceSession(path); } catch (OnnxRuntimeException) { } } After that, a null session means the rule."],
      answer: C`var forgetting = new Careful(Console.ReadLine() ?? "");
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    float[] n = [.. line.Split(' ').Select(float.Parse)];
    float chance = forgetting.Chance(n[0], n[1], n[2]);
    Console.WriteLine($"{chance:F2} by the {forgetting.Source}");
}
Console.WriteLine($"opened {forgetting.Opened}");

interface IForgetting
{
    string Source { get; }
    float Chance(float days, float lapses, float seconds);
}

class Careful(string path) : IForgetting
{
    InferenceSession? session;
    public int Opened { get; private set; }
    public string Source { get; private set; } = "rule";

    public float Chance(float days, float lapses, float seconds)
    {
        bool strange = days > 60 || days < 0 || lapses < 0 || seconds < 0;
        if (!strange && Opened == 0) Open();
        if (strange || session is null)
        {
            Source = "rule";
            return days >= 14 ? 1 : 0;
        }
        Source = "model";
        using var results = session.Run([NamedOnnxValue.CreateFromTensor("X", new DenseTensor<float>(new[] { days, lapses, seconds }, [1, 3]))]);
        return results.First(r => r.Name == "probabilities").AsTensor<float>()[0, 1];
    }

    void Open()
    {
        Opened++;
        try { session = new InferenceSession(path); }
        catch (OnnxRuntimeException) { session = null; }
    }
}` + ONNX }
  } });

  /* ================================================================
     retrieval cards for T3.6
     ================================================================ */
  K.add({ cards: {
    "t3b-shape": { title: "Rows and columns of a tensor", lesson: "T3.6", concepts: ["onnx-run"], kind: "predict",
      vary: function (r) {
        var rows = 2 + r(2), cols = 2 + r(3), n = rows * cols, start = 1 + r(9), nums = [], i;
        for (i = 0; i < n; i++) nums.push(start + i * 2);
        var a = [r(rows), r(cols)], b = [rows - 1, r(cols)];
        return { prompt: "What does this print?", label: n + " numbers, " + rows + " rows of " + cols, params: [],
          src: "float[] numbers = [" + nums.join(", ") + "];\nvar table = new DenseTensor<float>(numbers, [" + rows + ", " + cols + "]);\nConsole.WriteLine($\"{table[" + a.join(", ") + "]} {table[" + b.join(", ") + "]}\");" + ONNX,
          hint: "The numbers fill the first row, then the second. table[row, column], both from 0." };
      } },
    "t3b-run": { title: "Run the model on a row", lesson: "T3.6", concepts: ["onnx-run", "onnx-file"], kind: "write",
      vary: function (r) {
        var line = pick(r, [0.2, 0.35, 0.6, 0.75]), words = pick(r, [["review", "wait"], ["now", "later"], ["yes", "no"]]);
        var pool = [[2, 0, 4], [12, 3, 9], [28, 5, 20], [20, 1, 6], [5, 5, 12], [30, 0, 3], [9, 2, 25], [15, 4, 8], [0, 0, 2], [18, 3, 14]];
        function out(x) { var c = chance(x); return c.toFixed(2) + " " + (c >= line ? words[0] : words[1]); }
        function some(n) { var o = []; while (o.length < n) { var x = pick(r, pool); if (o.indexOf(x) < 0) o.push(x); } return o; }
        var sets = [some(3), some(4)];
        var top = "using var session = new InferenceSession(\"forget.json\");\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    float[] row = [.. line.Split(' ').Select(float.Parse)];\n";
        return { prompt: "Each line is a card: days, lapses, seconds. Run the model on it (the input is `X`, the output `probabilities`). Print the chance of label 1 to two places, then `" + words[0] + "` when it is at least " + line + ", else `" + words[1] + "`.",
          label: "`" + words[0] + "` from " + line, params: [String(line), words[0], words[1]], fs: FS,
          starter: top + "\n}" + ONNX,
          cases: sets.map(function (s) { return { stdin: s.map(function (x) { return x.join(" "); }).join("\n"), out: s.map(out).join("\n") }; }),
          rules: [uses(/CreateFromTensor/, "Name the input with NamedOnnxValue.CreateFromTensor.")],
          hint: "session.Run([NamedOnnxValue.CreateFromTensor(\"X\", new DenseTensor<float>(row, [1, 3]))]) and then .AsTensor<float>()[0, 1]",
          answer: top + "    using var results = session.Run([NamedOnnxValue.CreateFromTensor(\"X\", new DenseTensor<float>(row, [1, 3]))]);\n    float chance = results.First(r => r.Name == \"probabilities\").AsTensor<float>()[0, 1];\n    Console.WriteLine($\"{chance:F2} {(chance >= " + line + "f ? \"" + words[0] + "\" : \"" + words[1] + "\")}\");\n}" + ONNX };
      } },
    "t3b-steps": { title: "Two steps by hand", lesson: "T3.6", concepts: ["onnx-file"], kind: "predict",
      vary: function (r) {
        var off = [10 * (1 + r(3)), 2 + r(3)], w = [1 + r(3), -(1 + r(3))], row = [off[0] + 2 * (r(5) - 2), off[1] + r(5) - 1], b = r(4) - 1;
        return { prompt: "What does this print? A step that scales, then a step that weighs.", label: "the row " + row.join(", "), params: [],
          src: "float[] offset = [" + off.join(", ") + "], scale = [0.5f, 1], weights = [" + w.join(", ") + "];\nfloat[] row = [" + row.join(", ") + "];\nfloat score = " + b + ";\nfor (int i = 0; i < row.Length; i++)\n    score += (row[i] - offset[i]) * scale[i] * weights[i];\nConsole.WriteLine($\"score {score}, label {(score > 0 ? 1 : 0)}\");",
          hint: "For each place: take the offset away, times the scale, times the weight. Add them to the starting score." };
      } },
    "t3b-size": { title: "How big is the file?", lesson: "T3.6", concepts: ["onnx-local"], kind: "predict",
      vary: function (r) {
        var m = pick(r, [5, 20, 30, 60, 120, 400]), t = pick(r, [["float", 4], ["Half", 2], ["double", 8]]), d = pick(r, [100, 200, 500]);
        return { prompt: "What does this print? A float takes 4 bytes, a Half 2 and a double 8.", label: m + " million numbers as " + t[0], params: [],
          src: "long numbers = " + m + "_000_000;\nint bytes = " + t[1] + ";   // one " + t[0] + "\nlong whole = numbers * bytes / 1_000_000;\nlong small = numbers / 1_000_000;   // one byte each\nConsole.WriteLine($\"{whole} MB, or {small} MB in bytes\");\nConsole.WriteLine(whole <= " + d + " ? \"ship it as it is\" : small <= " + d + " ? \"quantise it\" : \"leave it on a server\");",
          hint: "Numbers times bytes, over a million. Then compare each size with " + d + " MB." };
      } }
  } });

  /* ================================================================
     the part's project, in Rider: Semantic search over your notes
     ================================================================ */
  K.project("rp-t3b-search", {
    unit: "T3B", title: "Semantic search over your notes", folder: "semantic-search", solution: "SemanticSearch.sln",
    scaffoldVersion: 1, minValidator: "1.1.0", sdk: ".NET 10 SDK",
    summary: "A search over a folder of notes, by meaning and by words: an index of vectors kept in a file, made again only for notes that changed, and a command line. It works offline, built in Rider on Microsoft.Extensions.AI.",
    brief: [
      "`src/Notes.Search` is the search and `src/Notes.Cli` the command line; both are yours to build. `NoteFolder` reads the notes and `LocalEmbeddings` makes the vectors: they are given. `tests/Notes.Tests` holds your tests. Kurenai's acceptance tests (`tests/Notes.Acceptance`) check milestones 1–5 with vectors set by hand.",
      { ul: [
        "`LocalEmbeddings` needs no network and no key. It counts words and parts of words, with ten short lists of words that belong together. It is not a trained model, and its own comment says what it cannot do.",
        "Your code asks for an `IEmbeddingGenerator<string, Embedding<float>>` and never names the one in the box, except in one line of `Program.cs`. The README shows how to put a real model there. That step is optional, and no test checks it.",
        "`Directory.Build.props`, `tests/Notes.Acceptance/` and `.kurenai/validate.cs` are **protected**."
      ] }
    ],
    milestones: [
      { id: "m1", title: "How alike?", lessons: ["T3.4"], about: "Cosine similarity: 0 for a vector of zeros, and an ArgumentException for two lengths.", checks: [{ type: "tests", class: "Milestone1" }] },
      { id: "m2", title: "Index once, search often", lessons: ["T3.4", "T3.5"], about: "All the notes in one call; a search embeds only the query; nearest first, above a floor.", checks: [{ type: "tests", class: "Milestone2" }] },
      { id: "m3", title: "Only what changed", lessons: ["T3.5"], about: "A SHA256 fingerprint for each note: new and changed ones are embedded, gone ones leave, and a failed call spoils nothing.", checks: [{ type: "tests", class: "Milestone3" }, { type: "source", path: "src/Notes.Search", contains: ["SHA256"] }] },
      { id: "m4", title: "Saved in a file", lessons: ["T3.5"], about: "JSON with the model's name, written to a second file and moved; empty when it is missing, damaged or another model's.", checks: [{ type: "tests", class: "Milestone4" }, { type: "source", path: "src/Notes.Search", contains: ["File\\.Move"] }] },
      { id: "m5", title: "Words as well as meaning", lessons: ["T3.5"], about: "A ranking by shared words, and two rankings joined by place.", checks: [{ type: "tests", class: "Milestone5" }] },
      { id: "m6", title: "The command line, tested and committed", lessons: ["T3.4", "T3.5", "T3.6"], about: "Load, update, save, then one search a line; the generator made in one place; five or more of your own tests; no warnings; committed.",
        checks: [
          { type: "source", path: "src/Notes.Cli", contains: ["IEmbeddingGenerator<", "LoadAsync", "SaveAsync"] },
          { type: "run", project: "src/Notes.Cli", stdin: "loaf\nCS1503\nOkafor\nthe journey by bus\nzebra xylophone\n:quit\n", contains: ["8 notes", "1. Bread (food/bread.md)", "1. CS1503 (school/cs1503.md)", "1. January mocks (school/mocks.md)", "1. Getting to Leeds (travel.md)", "Nothing found.", "Bye."] },
          { type: "owntests", prefix: "Notes.Tests.", min: 5 }, { type: "warnings", max: 0 }, { type: "git" }
        ] }
    ],
    protected: ["Directory.Build.props", "tests/Notes.Acceptance/Notes.Acceptance.csproj", "tests/Notes.Acceptance/HandMade.cs", "tests/Notes.Acceptance/Milestone1.cs", "tests/Notes.Acceptance/Milestone2.cs", "tests/Notes.Acceptance/Milestone3.cs", "tests/Notes.Acceptance/Milestone4.cs", "tests/Notes.Acceptance/Milestone5.cs", ".kurenai/validate.cs"],
    reward: { xp: 140, gold: 35, hp: 8 }
  });
})();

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
  function sh(cap, src) { return { code: { lang: "shell", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function py(cap, src) { return { code: { lang: "python", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function mine(s) { return String(s).replace(/\/\/ -{4} a small library:[\s\S]*?\/\/ -{4} end of the small library -{4}/, ""); }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(mine(s)); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(mine(s)); }, msg: msg }; }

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
        "**Cosine similarity** says how alike two directions are: 1 is the same way, 0 is nothing in common, −1 is opposite.",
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
        ["Compare scores with each other", "one model calls 0.5 close, another calls it far"],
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
      { ul: [ "A vector of length 1 is a **unit vector**. Many models give them already; the model's page says so.", "A search over many notes then does less work for each one." ] },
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
      ["What do cosines of 1, 0 and −1 mean?", "The same direction; nothing in common; opposite directions."],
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
      rules: [uses(/Sqrt/, "A length is a square root: MathF.Sqrt.")],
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
      hidden: [{ stdin: "Money: Save for the trip\nTravel: A trip by train\n---\nA cheap price\nThe airport road", out: "Money <- A cheap price\nTravel <- The airport road" }, { stdin: "Sport: A race\n---\nThe team bus\nThe match\nA bug in the code", out: "Sport <- The team bus\nSport <- The match\n? <- A bug in the code" }],
      rules: [uses(/GroupBy|Dictionary</, "Gather the examples of each label.", "groups")],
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
          rules: [uses(/OrderByDescending|MaxBy|Sort/, "Put the highest score first.")],
          hint: "notes.Select(n => (n.Key, Score: Cosine(question, n.Value))).Where(h => h.Score >= 0.6f).OrderByDescending(h => h.Score).Take(" + n + ")",
          answer: top + "    var hits = notes\n        .Select(n => (Name: n.Key, Score: Cosine(question, n.Value)))\n        .Where(h => h.Score >= 0.6f)\n        .OrderByDescending(h => h.Score)\n        .Take(" + n + ")\n        .Select(h => h.Name)\n        .ToList();\n    Console.WriteLine(hits.Count == 0 ? \"nothing\" : string.Join(\" \", hits));\n}" + COSINE };
      } }
  } });
})();

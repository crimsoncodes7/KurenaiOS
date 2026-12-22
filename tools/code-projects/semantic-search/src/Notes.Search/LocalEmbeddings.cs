using System.Text;
using Microsoft.Extensions.AI;

namespace Notes.Search;

/// <summary>
/// An embedding generator in the box: no network, no key, no download, and the same text always
/// gives the same vector. Given to you; nothing to do here.
///
/// What it is: every word, and every three letters in a row, adds to one of 512 places. Words in
/// one line of <see cref="Groups"/> also share a place, so "loaf" comes near "bread".
/// What it is not: a trained model. It knows no meaning beyond those lines, and nothing about the
/// order of words. The README says how to put a real model in its place.
/// </summary>
public sealed class LocalEmbeddings : IEmbeddingGenerator<string, Embedding<float>>
{
    /// <summary>The name to save with an index. Change it when you change anything here.</summary>
    public const string Model = "kurenai-local-1";

    const int Size = 512;

    static readonly string[] Groups =
    [
        "bread loaf dough flour bake baking baked baker",
        "cook cooking recipe meal soup dinner kitchen",
        "car vehicle engine driver driving garage",
        "laptop computer pc screen keyboard",
        "exam exams test tests revise revision study studying",
        "train bus ticket journey travel trip station",
        "money cost costs price pay paid budget cheap",
        "sleep sleeping tired rest bed night",
        "run running race training jog exercise",
        "plant plants garden seed seeds soil grow growing"
    ];

    static readonly HashSet<string> Small =
        ["the", "and", "for", "you", "are", "was", "with", "that", "this", "from", "have", "has", "not", "but", "can", "how", "what", "when", "where", "does", "did", "will", "your", "its", "into", "about"];

    static readonly Dictionary<string, int> GroupOf =
        Groups.SelectMany((line, i) => line.Split(' ').Select(word => (word, i))).ToDictionary(x => x.word, x => x.i);

    public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return Task.FromResult(new GeneratedEmbeddings<Embedding<float>>(values.Select(v => new Embedding<float>(Embed(v)) { ModelId = Model })));
    }

    static float[] Embed(string text)
    {
        float[] vector = new float[Size];
        foreach (string word in Words(text))
        {
            if (word.Length < 3 || Small.Contains(word)) continue;
            Add(vector, "word " + word, 1.0f);
            if (GroupOf.TryGetValue(word, out int group)) Add(vector, "group " + group, 2.0f);
            string padded = $"<{word}>";
            for (int i = 0; i + 3 <= padded.Length; i++) Add(vector, "part " + padded.Substring(i, 3), 0.25f);
        }
        float length = MathF.Sqrt(vector.Sum(x => x * x));
        return length == 0 ? vector : [.. vector.Select(x => x / length)];
    }

    static void Add(float[] vector, string feature, float weight)
    {
        uint hash = 2166136261;   // FNV-1a: the same on every machine and at every start
        foreach (byte b in Encoding.UTF8.GetBytes(feature)) hash = (hash ^ b) * 16777619;
        hash ^= hash >> 16;
        vector[hash % Size] += (hash >> 20 & 1) == 0 ? weight : -weight;
    }

    static IEnumerable<string> Words(string text)
    {
        var word = new StringBuilder();
        foreach (char c in text.ToLowerInvariant() + " ")
        {
            if (char.IsLetterOrDigit(c)) { word.Append(c); continue; }
            if (word.Length > 0) yield return word.ToString();
            word.Clear();
        }
    }

    public object? GetService(Type serviceType, object? serviceKey = null) =>
        serviceKey is null && serviceType == typeof(EmbeddingGeneratorMetadata) ? new EmbeddingGeneratorMetadata("kurenai", null, Model, Size)
        : serviceKey is null && serviceType.IsInstanceOfType(this) ? this
        : null;

    public void Dispose() { }
}

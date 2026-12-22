namespace Notes.Acceptance;

/// <summary>A generator whose vectors were set by hand, and which remembers what it was asked.</summary>
public sealed class HandMade : IEmbeddingGenerator<string, Embedding<float>>
{
    readonly Dictionary<string, float[]> vectors = [];

    /// <summary>The texts of every call, one list a call.</summary>
    public List<List<string>> Calls { get; } = [];

    /// <summary>When set, the next call fails, as a lost connection does.</summary>
    public bool Fails { get; set; }

    public HandMade Knows(string text, params float[] vector) { vectors[text] = vector; return this; }
    public HandMade Knows(Note note, params float[] vector) => Knows(note.Title + "\n" + note.Text, vector);

    public async Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
    {
        await Task.Yield();
        cancellationToken.ThrowIfCancellationRequested();
        List<string> texts = [.. values];
        Calls.Add(texts);
        if (Fails) throw new HttpRequestException("The connection was lost.");
        return new GeneratedEmbeddings<Embedding<float>>(texts.Select(t => new Embedding<float>(
            vectors.TryGetValue(t, out float[]? v) ? v : throw new InvalidOperationException($"No vector was set for \"{t}\". Embed note.Content, or the query as it was typed."))));
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}

/// <summary>A few notes with vectors of three numbers: food, sport, travel.</summary>
public static class Samples
{
    public static readonly Note Bread = new("bread.md", "Bread", "Leave the dough for an hour.");
    public static readonly Note Match = new("match.md", "Match", "It starts at three.");
    public static readonly Note Coach = new("coach.md", "Coach to the match", "Leaves at one.");

    public static HandMade Generator() => new HandMade()
        .Knows(Bread, 1, 0, 0).Knows(Match, 0, 2, 0).Knows(Coach, 0, 3, 4)
        .Knows("loaf", 3, 0, 0).Knows("training", 0, 1, 0).Knows("a trip", 0, 0, 1)
        .Knows("???", 0, 0, 0).Knows("opposite", -1, -1, -1);

    public static async Task<NoteIndex> IndexAsync(HandMade generator, params Note[] notes)
    {
        var index = new NoteIndex(generator, "hand-1");
        await index.UpdateAsync(notes.Length > 0 ? notes : [Bread, Match, Coach]);
        return index;
    }
}

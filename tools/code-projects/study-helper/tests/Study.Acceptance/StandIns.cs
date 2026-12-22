using System.Text.Json;

namespace Study.Acceptance;

/// <summary>A generator whose vectors were set by hand, and which keeps what it was asked.</summary>
internal sealed class HandMade : IEmbeddingGenerator<string, Embedding<float>>
{
    private readonly Dictionary<string, float[]> vectors = [];

    /// <summary>The texts of every call, one list a call.</summary>
    public List<List<string>> Calls { get; } = [];

    /// <summary>When set, the next calls fail, as a lost connection does.</summary>
    public bool Fails { get; set; }

    public HandMade Knows(string text, params float[] vector) { vectors[text] = vector; return this; }
    public HandMade Knows(Chunk chunk, params float[] vector) => Knows(chunk.Heading + "\n" + chunk.Text, vector);

    public async Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(IEnumerable<string> values, EmbeddingGenerationOptions? options = null, CancellationToken cancellationToken = default)
    {
        await Task.Yield();
        cancellationToken.ThrowIfCancellationRequested();
        List<string> texts = [.. values];
        Calls.Add(texts);
        if (Fails) throw new HttpRequestException("The connection was lost.");
        return new GeneratedEmbeddings<Embedding<float>>(texts.Select(t => new Embedding<float>(
            vectors.TryGetValue(t, out float[]? v) ? v : throw new InvalidOperationException($"No vector was set for \"{t}\". Embed chunk.Content, or the question as it was typed."))));
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}

/// <summary>A model that gives the replies it was given, in order, and keeps what it was sent.</summary>
internal sealed class Scripted(params string[] replies) : IChatClient
{
    public List<IReadOnlyList<ChatMessage>> Calls { get; } = [];
    public List<ChatOptions?> Options { get; } = [];
    public Exception? Fails { get; set; }

    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        await Task.Yield();
        cancellationToken.ThrowIfCancellationRequested();
        Calls.Add([.. messages]);
        Options.Add(options);
        if (Fails is not null) throw Fails;
        if (Calls.Count > replies.Length) throw new InvalidOperationException($"The model was asked {Calls.Count} times, and the test expected {replies.Length} at most.");
        return new ChatResponse(new ChatMessage(ChatRole.Assistant, replies[Calls.Count - 1]));
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => throw new NotSupportedException("These tests do not stream.");

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }

    /// <summary>A reply made of statements.</summary>
    public static string Says(params (string Text, int Source, string Quote)[] statements)
        => JsonSerializer.Serialize(new { statements = statements.Select(s => new { text = s.Text, source = s.Source, quote = s.Quote }) });
}

/// <summary>Three chunks with vectors of three numbers: the library, the canteen, the coach.</summary>
internal static class School
{
    public static readonly Chunk Hours = new("library.md#1", "Library > Hours", "The library closes at five. On Fridays it closes at three.");
    public static readonly Chunk Canteen = new("canteen.md#1", "Canteen", "The canteen sells soup on Fridays.");
    public static readonly Chunk Coach = new("trip.md#2", "Trip > Coach", "The coach to Leeds leaves at nine.");

    public static HandMade Generator() => new HandMade()
        .Knows(Hours, 1, 0, 0).Knows(Canteen, 3, 4, 0).Knows(Coach, 0, 0, 2)
        .Knows("closing time?", 2, 0, 0).Knows("soup?", 0, 1, 0).Knows("the coach?", 0, 0, 1)
        .Knows("???", 0, 0, 0).Knows("the pool?", -1, -1, -1);

    public static async Task<ChunkIndex> IndexAsync(HandMade generator, params Chunk[] chunks)
    {
        var index = new ChunkIndex(generator);
        await index.AddAsync(chunks.Length > 0 ? chunks : [Hours, Canteen, Coach]);
        return index;
    }

    public static async Task<StudyHelper> HelperAsync(IChatClient model) => new(await IndexAsync(Generator()), model);
}

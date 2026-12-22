using Microsoft.Extensions.AI;

namespace Study.Core;

/// <summary>One vector a chunk, in memory. Milestone 2 in BRIEF.md.</summary>
public class ChunkIndex(IEmbeddingGenerator<string, Embedding<float>> generator)
{
    private readonly IEmbeddingGenerator<string, Embedding<float>> generator = generator;

    /// <summary>How many chunks the index holds.</summary>
    public int Count => throw new NotImplementedException();

    /// <summary>Embeds the chunks in one call and adds them.</summary>
    public Task AddAsync(IReadOnlyList<Chunk> chunks, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }

    /// <summary>The chunks nearest to the question, nearest first: at most top of them, none under the floor, and no more than maxWords words in all.</summary>
    public Task<IReadOnlyList<Found>> SearchAsync(string question, int top = 4, float floor = 0.2f, int maxWords = 200, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }
}

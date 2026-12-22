using Microsoft.Extensions.AI;

namespace Notes.Search;

/// <summary>One vector a note, made once and searched many times. Milestones 2–4 in BRIEF.md.</summary>
public class NoteIndex(IEmbeddingGenerator<string, Embedding<float>> generator, string model)
{
    private readonly IEmbeddingGenerator<string, Embedding<float>> generator = generator;
    private readonly string model = model;

    /// <summary>How many notes the index holds.</summary>
    public int Count => throw new NotImplementedException();

    /// <summary>Brings the index into step with the notes. Embeds only what is new or changed, in one call.</summary>
    public Task<IndexChanges> UpdateAsync(IReadOnlyList<Note> notes, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }

    /// <summary>The notes nearest to the query, nearest first; equal scores in the order of their ids.</summary>
    public Task<IReadOnlyList<Hit>> SearchAsync(string query, int top = 5, float floor = 0.25f, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }

    /// <summary>Writes the index to a file, whole or not at all.</summary>
    public Task SaveAsync(string path, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }

    /// <summary>Reads an index back. An empty one when the file is missing, damaged, or made by another model.</summary>
    public static Task<NoteIndex> LoadAsync(string path, IEmbeddingGenerator<string, Embedding<float>> generator, string model, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }
}

using Microsoft.Extensions.AI;

namespace Study.Core;

/// <summary>Answers a question from the notes alone. Milestones 3 and 4 in BRIEF.md.</summary>
public class StudyHelper(ChunkIndex index, IChatClient model)
{
    private readonly ChunkIndex index = index;
    private readonly IChatClient model = model;

    /// <summary>The messages for the model: the rules, then the question and the numbered sources as JSON.</summary>
    public static IReadOnlyList<ChatMessage> BuildPrompt(string question, IReadOnlyList<Chunk> sources)
    {
        throw new NotImplementedException();
    }

    /// <summary>Finds the sources, asks the model once, and keeps the statements that hold. With no source found, the model is not asked.</summary>
    public Task<Answer> AskAsync(string question, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }
}

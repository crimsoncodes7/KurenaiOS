using Microsoft.Extensions.AI;

namespace Assistant.Core;

/// <summary>One conversation with a model that has tools. Milestones 2–5 in BRIEF.md.</summary>
/// <param name="model">The model, or a stand-in. It knows nothing of the loop.</param>
/// <param name="tools">The tools it is offered. One that changes something is an <see cref="ApprovalRequiredAIFunction"/>.</param>
/// <param name="question">Writes the question for a call that waits. It throws a <see cref="ToolException"/> when there is nothing to ask.</param>
/// <param name="maxTurns">The most calls to the model for one question, or for one answer to what waits.</param>
/// <param name="log">Is given one entry for each thing that happens to a tool.</param>
public class AssistantChat(IChatClient model, IReadOnlyList<AITool> tools, Func<FunctionCallContent, string> question, int maxTurns = 8, Action<ToolLogEntry>? log = null)
{
    /// <summary>The answer when the turns run out.</summary>
    public const string Stopped = "I stopped before I had finished. Please ask for less at once.";

    private readonly IChatClient model = model;
    private readonly IReadOnlyList<AITool> tools = tools;
    private readonly Func<FunctionCallContent, string> question = question;
    private readonly int maxTurns = maxTurns;
    private readonly Action<ToolLogEntry>? log = log;

    /// <summary>Asks something. Whatever still waits from before is declined first.</summary>
    public Task<AssistantReply> AskAsync(string text, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }

    /// <summary>Answers everything that waits: yes to the ids in <paramref name="approved"/>, and no to all the others.</summary>
    /// <exception cref="InvalidOperationException">Nothing is waiting.</exception>
    public Task<AssistantReply> AnswerAsync(IReadOnlySet<string> approved, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }
}

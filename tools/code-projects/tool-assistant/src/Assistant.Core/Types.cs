namespace Assistant.Core;

/// <summary>Something went wrong that the model may read about. Its message is written for the model.</summary>
public class ToolException(string message) : Exception(message);

/// <summary>What the assistant gives back: its text, and the changes that wait for a yes.</summary>
/// <param name="Text">The answer. It may be empty while something waits.</param>
/// <param name="Waiting">Empty when the assistant has finished.</param>
public record AssistantReply(string Text, IReadOnlyList<PendingChange> Waiting);

/// <summary>A change that has not been made. It is made only after a yes.</summary>
/// <param name="Id">The id of the approval request.</param>
/// <param name="Tool">The tool's name.</param>
/// <param name="Question">What to ask the person, written by your program.</param>
public record PendingChange(string Id, string Tool, string Question);

/// <summary>One line of the log. No word that a person or a model wrote may be in it.</summary>
/// <param name="Tool">The name of one of your tools.</param>
/// <param name="Arguments">The names of the arguments that were given and that the tool has, with ", " between.</param>
/// <param name="Outcome">asked, approved, declined, "ok, 12 characters" or "failed: IOException".</param>
public record ToolLogEntry(string Tool, string Arguments, string Outcome)
{
    /// <summary>For example "delete_homework(id): asked".</summary>
    public override string ToString() => $"{Tool}({Arguments}): {Outcome}";
}

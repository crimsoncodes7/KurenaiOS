using Microsoft.Extensions.AI;

namespace Assistant.Core;

/// <summary>What a model may ask for on a homework list. Milestone 1 in BRIEF.md.</summary>
public class HomeworkTools(HomeworkList list)
{
    private readonly HomeworkList list = list;

    /// <summary>list_homework, which only reads, and add_homework and delete_homework, which wait for a yes.</summary>
    public IReadOnlyList<AITool> All => throw new NotImplementedException();

    /// <summary>What to ask the person before this call runs, from its arguments and the list.</summary>
    /// <exception cref="ToolException">The call does not make sense, so there is nothing to ask.</exception>
    public string Question(FunctionCallContent call)
    {
        throw new NotImplementedException();
    }
}

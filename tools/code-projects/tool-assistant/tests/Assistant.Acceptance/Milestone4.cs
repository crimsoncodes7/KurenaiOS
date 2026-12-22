using static Assistant.Acceptance.ScriptedModel;

namespace Assistant.Acceptance;

public class Milestone4
{
    private readonly Desk desk = new();

    private static readonly AITool[] Tools =
    [
        AIFunctionFactory.Create((int days, string subject) => days is < 1 or > 14 ? throw new ToolException($"days must be from 1 to 14, not {days}.") : $"{days} days of {subject}", "plan", "Plans revision."),
        AIFunctionFactory.Create(string () => throw new IOException("/Users/ada/diary.txt is locked"), "read_file", "Reads the diary.")
    ];

    private AssistantChat Chat(IChatClient model) => new(model, Tools, desk.Question, 12);

    private async Task<string> ResultOf(FunctionCallContent call)
    {
        var model = new ScriptedModel(Ask(call), Say("I see."));
        Assert.Equal("I see.", (await Chat(model).AskAsync("Go.")).Text);
        return model.Result(call.CallId);
    }

    [Fact]
    public async Task An_unknown_tool_is_an_error_with_its_name()
    {
        string result = await ResultOf(Call("c1", "play_music"));
        Assert.StartsWith("Error: ", result);
        Assert.Contains("play_music", result);
    }

    [Fact]
    public async Task A_missing_argument_is_an_error_that_names_the_arguments()
    {
        string result = await ResultOf(Call("c1", "plan", ("subject", "maths")));
        Assert.StartsWith("Error: ", result);
        Assert.Contains("days", result);
        Assert.Contains("subject", result);
    }

    [Fact]
    public async Task So_is_an_argument_of_the_wrong_type()
    {
        string result = await ResultOf(Call("c1", "plan", ("days", "a week"), ("subject", "maths")));
        Assert.StartsWith("Error: ", result);
        Assert.Contains("days", result);
        Assert.Contains("subject", result);
    }

    [Fact]
    public async Task A_ToolException_is_passed_on_in_its_own_words()
        => Assert.Equal("Error: days must be from 1 to 14, not 40.", await ResultOf(Call("c1", "plan", ("days", 40), ("subject", "maths"))));

    [Fact]
    public async Task Any_other_exception_says_only_that_the_tool_failed()
        => Assert.Equal("Error: read_file failed.", await ResultOf(Call("c1", "read_file")));

    [Fact]
    public async Task After_an_error_the_model_can_do_better()
    {
        var model = new ScriptedModel(Ask(Call("c1", "plan", ("days", 40), ("subject", "maths"))), Ask(Call("c2", "plan", ("days", 7), ("subject", "maths"))), Say("Seven days."));
        Assert.Equal("Seven days.", (await Chat(model).AskAsync("Plan it.")).Text);
        Assert.Equal("7 days of maths", model.Result("c2"));
    }

    [Fact]
    public async Task Many_errors_in_a_row_do_not_end_the_conversation()
    {
        List<Func<IReadOnlyList<ChatMessage>, AIContent[]>> turns = [.. Enumerable.Range(1, 6).Select(i => Ask(Call($"c{i}", "read_file")))];
        Assert.Equal("I give up.", (await Chat(new ScriptedModel([.. turns, Say("I give up.")])).AskAsync("Read it.")).Text);
    }
}

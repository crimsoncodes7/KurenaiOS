using static Assistant.Acceptance.ScriptedModel;

namespace Assistant.Acceptance;

public class Milestone2
{
    private readonly Desk desk = new();

    [Fact]
    public async Task An_answer_with_no_tools_is_one_call()
    {
        var model = new ScriptedModel(Say("Hello."));
        AssistantReply reply = await desk.Chat(model).AskAsync("Hi");
        Assert.Equal("Hello.", reply.Text);
        Assert.Empty(reply.Waiting);
        Assert.Equal(["read_diary", "book_room"], model.Offered.Single());
    }

    [Fact]
    public async Task A_reading_tool_runs_and_its_result_goes_back()
    {
        var model = new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday"))), m => [new TextContent($"You are {m[^1].Contents.OfType<FunctionResultContent>().Single().Result}.")]);
        AssistantReply reply = await desk.Chat(model).AskAsync("Am I free on Monday?");
        Assert.Equal("You are free on Monday.", reply.Text);
        Assert.Equal(["Monday"], desk.Reads);
        Assert.Equal(2, model.Calls.Count);
    }

    [Fact]
    public async Task Two_requests_in_one_turn_are_both_answered()
    {
        var model = new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday")), Call("c2", "read_diary", ("day", "Tuesday"))), Say("Both."));
        await desk.Chat(model).AskAsync("Monday or Tuesday?");
        Assert.Equal("free on Monday", model.Result("c1"));
        Assert.Equal("free on Tuesday", model.Result("c2"));
    }

    [Fact]
    public async Task The_next_question_carries_the_whole_conversation()
    {
        var model = new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday"))), Say("Yes."), Say("Tuesday too."));
        AssistantChat chat = desk.Chat(model);
        await chat.AskAsync("Free on Monday?");
        await chat.AskAsync("And Tuesday?");
        Assert.Equal([ChatRole.User, ChatRole.Assistant, ChatRole.Tool, ChatRole.Assistant, ChatRole.User], model.Calls[^1].Select(m => m.Role));
        Assert.Equal(["Free on Monday?", "And Tuesday?"], model.Calls[^1].Where(m => m.Role == ChatRole.User).Select(m => m.Text));
    }

    [Fact]
    public async Task It_stops_after_the_last_turn_and_can_go_on()
    {
        int asked = 0;
        Func<IReadOnlyList<ChatMessage>, AIContent[]> again = _ => [Call($"c{++asked}", "read_diary", ("day", "Monday"))];
        var model = new ScriptedModel(again, again, again, Say("Here I am."));
        AssistantChat chat = desk.Chat(model, maxTurns: 3);
        AssistantReply reply = await chat.AskAsync("Keep looking.");
        Assert.Equal(AssistantChat.Stopped, reply.Text);
        Assert.Equal(3, model.Calls.Count);
        Assert.Equal("Here I am.", (await chat.AskAsync("Hello?")).Text);
    }

    [Fact]
    public async Task The_last_turn_is_offered_no_tools()
    {
        var model = new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday"))), Ask(Call("c2", "read_diary", ("day", "Tuesday"))), Say("Free on both."));
        AssistantReply reply = await desk.Chat(model, maxTurns: 3).AskAsync("When am I free?");
        Assert.Equal("Free on both.", reply.Text);
        Assert.Equal([2, 2, 0], model.Offered.Select(o => o.Length));
    }

    [Fact]
    public async Task A_question_that_failed_can_be_asked_again()
    {
        var model = new ScriptedModel(Say("Hello."), _ => throw new HttpRequestException("503"), Say("Free."));
        AssistantChat chat = desk.Chat(model);
        await chat.AskAsync("Hi");
        await Assert.ThrowsAsync<HttpRequestException>(() => chat.AskAsync("Free on Monday?"));
        await chat.AskAsync("Free on Monday?");
        Assert.Equal(["Hi", "Free on Monday?"], model.Calls[^1].Where(m => m.Role == ChatRole.User).Select(m => m.Text));
    }

    [Fact]
    public async Task Cancelling_gets_through()
    {
        using var stop = new CancellationTokenSource();
        AITool slow = AIFunctionFactory.Create(async (CancellationToken token) => { stop.Cancel(); await Task.Delay(5000, token); return "late"; }, "wait_long", "Takes its time.");
        var chat = new AssistantChat(new ScriptedModel(Ask(Call("c1", "wait_long")), Say("Done.")), [slow], desk.Question);
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => chat.AskAsync("Go.", stop.Token));
    }
}

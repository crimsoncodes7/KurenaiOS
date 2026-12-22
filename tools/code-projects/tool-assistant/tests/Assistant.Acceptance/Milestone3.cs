using static Assistant.Acceptance.ScriptedModel;

namespace Assistant.Acceptance;

public class Milestone3
{
    private readonly Desk desk = new();
    private static readonly HashSet<string> Nobody = [];

    [Fact]
    public async Task Nothing_changes_before_the_yes()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), Say("Booked."));
        AssistantReply reply = await desk.Chat(model).AskAsync("Book the library.");
        PendingChange change = Assert.Single(reply.Waiting);
        Assert.Equal(("book_room", "Book the library?"), (change.Tool, change.Question));
        Assert.Empty(desk.Changes);
        Assert.Single(model.Calls);
    }

    [Fact]
    public async Task A_yes_runs_it_once_and_tells_the_model()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), Say("It is booked."), Say("Bye."));
        AssistantChat chat = desk.Chat(model);
        AssistantReply asked = await chat.AskAsync("Book the library.");
        AssistantReply reply = await chat.AnswerAsync(asked.Waiting.Select(w => w.Id).ToHashSet());
        Assert.Equal("It is booked.", reply.Text);
        Assert.Equal("Booked r1.", model.Result("c1"));
        await Assert.ThrowsAsync<InvalidOperationException>(() => chat.AnswerAsync(asked.Waiting.Select(w => w.Id).ToHashSet()));
        await chat.AskAsync("Thanks.");
        Assert.Equal(["r1"], desk.Changes);
    }

    [Fact]
    public async Task A_no_changes_nothing_and_tells_the_model_why()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), Say("All right."));
        AssistantChat chat = desk.Chat(model);
        await chat.AskAsync("Book the library.");
        AssistantReply reply = await chat.AnswerAsync(Nobody);
        Assert.Equal("All right.", reply.Text);
        Assert.Empty(desk.Changes);
        Assert.Contains("The user said no.", model.Result("c1"));
    }

    [Fact]
    public async Task Each_change_has_its_own_answer()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1")), Call("c2", "book_room", ("room", "r2"))), Say("One of them."));
        AssistantChat chat = desk.Chat(model);
        AssistantReply asked = await chat.AskAsync("Book both.");
        Assert.Equal(["Book the library?", "Book the hall?"], asked.Waiting.Select(w => w.Question));
        await chat.AnswerAsync(new HashSet<string> { asked.Waiting[1].Id });
        Assert.Equal(["r2"], desk.Changes);
        Assert.Contains("The user said no.", model.Result("c1"));
        Assert.Equal("Booked r2.", model.Result("c2"));
    }

    [Fact]
    public async Task A_read_beside_a_change_is_not_asked_about()
    {
        var model = new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday")), Call("c2", "book_room", ("room", "r1"))), Say("Free, and booked."));
        AssistantChat chat = desk.Chat(model);
        AssistantReply asked = await chat.AskAsync("Book the library if I am free.");
        Assert.Equal("book_room", Assert.Single(asked.Waiting).Tool);
        await chat.AnswerAsync(asked.Waiting.Select(w => w.Id).ToHashSet());
        Assert.Equal("free on Monday", model.Result("c1"));
        Assert.Equal(["Monday"], desk.Reads);
        Assert.Equal(["r1"], desk.Changes);
    }

    [Fact]
    public async Task A_change_that_makes_no_sense_goes_back_to_the_model()
    {
        var model = new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday")), Call("c2", "book_room", ("room", "r9"))), Say("There is no such room."));
        AssistantReply reply = await desk.Chat(model).AskAsync("Book room 9.");
        Assert.Empty(reply.Waiting);
        Assert.Equal("There is no such room.", reply.Text);
        Assert.Contains("There is no room r9.", model.Result("c2"));
        Assert.Equal("free on Monday", model.Result("c1"));
        Assert.Empty(desk.Changes);
    }

    [Fact]
    public async Task Changes_that_make_no_sense_use_up_the_turns()
    {
        int asked = 0;
        Func<IReadOnlyList<ChatMessage>, AIContent[]> again = _ => [Call($"c{++asked}", "book_room", ("room", "r9"))];
        var model = new ScriptedModel(again, again, again);
        AssistantReply reply = await desk.Chat(model, maxTurns: 3).AskAsync("Book room 9.");
        Assert.Equal(AssistantChat.Stopped, reply.Text);
        Assert.Empty(reply.Waiting);
        Assert.Equal(3, model.Calls.Count);
    }

    [Fact]
    public async Task A_new_question_is_a_no()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), Say("At four."), Say("Bye."));
        AssistantChat chat = desk.Chat(model);
        await chat.AskAsync("Book the library.");
        AssistantReply reply = await chat.AskAsync("When does it close?");
        Assert.Equal("At four.", reply.Text);
        Assert.Empty(desk.Changes);
        Assert.Contains("The user moved on.", model.Result("c1"));
        await Assert.ThrowsAsync<InvalidOperationException>(() => chat.AnswerAsync(Nobody));
    }

    [Fact]
    public async Task A_yes_is_for_what_was_shown()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1")), Call("c2", "book_room", ("room", "r2"))), Say("Neither."));
        AssistantChat chat = desk.Chat(model);
        AssistantReply asked = await chat.AskAsync("Book both.");
        desk.Rooms["r1"] = "the cellar";
        desk.Rooms.Remove("r2");
        await chat.AnswerAsync(asked.Waiting.Select(w => w.Id).ToHashSet());
        Assert.Empty(desk.Changes);
        Assert.Contains("It has changed since the question.", model.Result("c1"));
        Assert.Contains("It has changed since the question.", model.Result("c2"));
    }

    [Fact]
    public async Task Another_change_waits_again()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), Ask(Call("c2", "book_room", ("room", "r2"))), Say("Done."));
        AssistantChat chat = desk.Chat(model);
        AssistantReply reply = await chat.AskAsync("Book the library, then the hall.");
        reply = await chat.AnswerAsync(reply.Waiting.Select(w => w.Id).ToHashSet());
        Assert.Equal("Book the hall?", Assert.Single(reply.Waiting).Question);
        Assert.Equal(["r1"], desk.Changes);
        reply = await chat.AnswerAsync(reply.Waiting.Select(w => w.Id).ToHashSet());
        Assert.Equal("Done.", reply.Text);
        Assert.Equal(["r1", "r2"], desk.Changes);
    }

    [Fact]
    public async Task A_change_is_made_once_even_when_the_next_call_fails()
    {
        var model = new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), _ => throw new HttpRequestException("503"), Say("It is booked."));
        AssistantChat chat = desk.Chat(model);
        AssistantReply asked = await chat.AskAsync("Book the library.");
        await Assert.ThrowsAsync<HttpRequestException>(() => chat.AnswerAsync(asked.Waiting.Select(w => w.Id).ToHashSet()));
        Assert.Equal(["r1"], desk.Changes);
        AssistantReply reply = await chat.AskAsync("Did it work?");
        Assert.Equal("It is booked.", reply.Text);
        Assert.Equal(["r1"], desk.Changes);
        Assert.Equal("Booked r1.", model.Result("c1"));
    }

    [Fact]
    public async Task With_nothing_waiting_there_is_nothing_to_answer()
        => await Assert.ThrowsAsync<InvalidOperationException>(() => desk.Chat(new ScriptedModel()).AnswerAsync(Nobody));
}

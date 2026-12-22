using static Assistant.Acceptance.ScriptedModel;

namespace Assistant.Acceptance;

public class Milestone5
{
    private readonly Desk desk = new();

    private string[] Lines => [.. desk.Log.Select(e => e.ToString())];

    [Fact]
    public async Task A_read_is_one_line()
    {
        await desk.Chat(new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday"))), Say("Yes."))).AskAsync("Am I free?");
        Assert.Equal(["read_diary(day): ok, 14 characters"], Lines);
    }

    [Fact]
    public async Task A_change_is_asked_answered_and_run()
    {
        AssistantChat chat = desk.Chat(new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1")), Call("c2", "book_room", ("room", "r2"))), Say("One.")));
        AssistantReply asked = await chat.AskAsync("Book both.");
        Assert.Equal(["book_room(room): asked", "book_room(room): asked"], Lines);
        await chat.AnswerAsync(new HashSet<string> { asked.Waiting[0].Id });
        Assert.Equal(["book_room(room): approved", "book_room(room): declined", "book_room(room): ok, 10 characters"], Lines[2..]);
    }

    [Fact]
    public async Task Moving_on_and_a_stale_yes_are_declined()
    {
        AssistantChat chat = desk.Chat(new ScriptedModel(Ask(Call("c1", "book_room", ("room", "r1"))), Ask(Call("c2", "book_room", ("room", "r2"))), Say("No.")));
        await chat.AskAsync("Book the library.");
        AssistantReply asked = await chat.AskAsync("No, the hall.");
        desk.Rooms["r2"] = "the cellar";
        await chat.AnswerAsync(asked.Waiting.Select(w => w.Id).ToHashSet());
        Assert.Equal(["book_room(room): asked", "book_room(room): declined", "book_room(room): asked", "book_room(room): declined"], Lines);
    }

    [Fact]
    public async Task A_failure_is_its_type_and_not_its_message()
    {
        List<ToolLogEntry> log = [];
        AITool[] tools =
        [
            AIFunctionFactory.Create(string () => throw new IOException("/Users/ada/diary.txt is locked"), "read_file", "Reads the diary."),
            AIFunctionFactory.Create(string (string text) => throw new ToolException($"'{text}' is too short."), "save_note", "Saves a note.")
        ];
        var chat = new AssistantChat(new ScriptedModel(Ask(Call("c1", "read_file"), Call("c2", "save_note", ("text", "I failed"))), Say("Sorry.")), tools, desk.Question, 8, log.Add);
        await chat.AskAsync("Save this.");
        Assert.Equal(["read_file(): failed: IOException", "save_note(text): failed: ToolException"], log.Select(e => e.ToString()));
    }

    [Fact]
    public async Task Names_that_the_model_made_up_stay_out()
    {
        var model = new ScriptedModel(
            Ask(Call("c1", "read_diary", ("I failed the mock", true), ("day", "Monday")), Call("c2", "tell_ada_i_failed")),
            Ask(Call("c3", "book_room", ("room", "r1"), ("because I failed", true))),
            Say("Hm."));
        await desk.Chat(model).AskAsync("I failed the mock. Tell Ada.");
        Assert.Contains("read_diary(day): ok, 14 characters", Lines);
        Assert.Contains("book_room(room): asked", Lines);
        Assert.DoesNotContain(Lines, l => l.Contains("fail", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task The_log_is_optional()
    {
        var chat = new AssistantChat(new ScriptedModel(Ask(Call("c1", "read_diary", ("day", "Monday"))), Say("Yes.")), desk.Tools, desk.Question);
        Assert.Equal("Yes.", (await chat.AskAsync("Am I free?")).Text);
    }
}

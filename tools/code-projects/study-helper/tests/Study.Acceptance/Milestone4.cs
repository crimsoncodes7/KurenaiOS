using static Study.Acceptance.School;

namespace Study.Acceptance;

/// <summary>Milestone 4 · only what the sources hold reaches the person.</summary>
public class Milestone4
{
    private static readonly Chunk[] Sent = [Hours, Canteen];

    [Theory]
    [InlineData(1, "On Fridays it closes at three", true)]
    [InlineData(1, "on fridays  it\ncloses AT three.", true)]
    [InlineData(2, "sells soup on Fridays", true)]
    [InlineData(2, "On Fridays it closes at three", false)]   // it is in source 1
    [InlineData(1, "On Fridays it closes at four", false)]
    [InlineData(0, "On Fridays it closes at three", false)]
    [InlineData(3, "The coach to Leeds leaves", false)]       // only two were sent
    [InlineData(-1, "sells soup on Fridays", false)]
    [InlineData(1, "closes at", false)]                       // two words prove nothing
    [InlineData(1, "", false)]
    [InlineData(1, "   ", false)]
    [InlineData(1, "On Fridays it closes at thr", false)]     // not whole words
    [InlineData(1, "ays it closes at three", false)]
    [InlineData(1, "Library > Hours", false)]                 // the heading, not the text
    public void A_quote_holds_when_its_words_are_in_the_source_it_names(int source, string quote, bool holds)
        => Assert.Equal(holds, Citations.Holds(new Statement("It closes at three.", source, quote), Sent));

    [Fact]
    public void Marks_that_a_model_likes_to_change_do_not_matter()
    {
        Chunk[] sent = [new("a.md#1", "A", "Mrs Okafor's key is \u201Cunder the mat\u201D, she says.")];
        Assert.True(Citations.Holds(new Statement("It is there.", 1, "Mrs Okafor\u2019s key is \"under the mat\""), sent));
    }

    [Fact]
    public void A_number_is_not_half_of_another()
    {
        Chunk[] sent = [new("a.md#1", "A", "The mock is in room 12.")];
        Assert.False(Citations.Holds(new Statement("Room 1.", 1, "mock is in room 1"), sent));
        Assert.True(Citations.Holds(new Statement("Room 12.", 1, "mock is in room 12"), sent));
    }

    [Fact]
    public void A_quote_may_be_whole_further_on()
    {
        Chunk[] sent = [new("a.md#1", "A", "The first mock is in room 12. The second mock is in room 1.")];
        Assert.True(Citations.Holds(new Statement("Room 1.", 1, "mock is in room 1"), sent));
    }

    [Fact]
    public void What_the_model_left_out_does_not_hold()
    {
        Assert.False(Citations.Holds(null, Sent));
        Assert.False(Citations.Holds(new Statement("It closes at three.", 1, null!), Sent));
        Assert.False(Citations.Holds(new Statement(null!, 1, "On Fridays it closes at three"), Sent));
        Assert.False(Citations.Holds(new Statement(" ", 1, "On Fridays it closes at three"), Sent));
    }

    [Fact]
    public async Task What_does_not_hold_is_taken_out_and_counted()
    {
        var model = new Scripted(Scripted.Says(
            ("It closes at three.", 1, "On Fridays it closes at three"),
            ("It has a pool.", 1, "a large heated pool"),
            ("There is soup.", 2, "The canteen sells soup"),
            ("The coach leaves at nine.", 3, "The coach to Leeds leaves at nine")));
        Answer answer = await (await HelperAsync(model)).AskAsync("closing time?");
        Assert.Equal(["It closes at three.", "There is soup."], answer.Statements.Select(s => s.Text));
        Assert.Equal(2, answer.Dropped);
        Assert.False(answer.Refused);
    }

    [Fact]
    public async Task When_nothing_holds_it_is_a_refusal()
    {
        var model = new Scripted(Scripted.Says(("It has a pool.", 1, "a large heated pool")));
        Answer answer = await (await HelperAsync(model)).AskAsync("closing time?");
        Assert.True(answer.Refused);
        Assert.Equal(1, answer.Dropped);
        Assert.Equal([Hours, Canteen], answer.Sources);
    }

    [Theory]
    [InlineData("""{"statements":[]}""")]
    [InlineData("""{"statements":null}""")]
    [InlineData("{}")]
    [InlineData("null")]
    [InlineData("")]
    [InlineData("I am sorry, but I cannot help with that.")]
    [InlineData("""{"statements":[{"text":"It closes at three.","source":1""")]
    public async Task No_statement_and_an_unreadable_reply_are_refusals(string reply)
    {
        Answer answer = await (await HelperAsync(new Scripted(reply))).AskAsync("closing time?");
        Assert.True(answer.Refused);
        Assert.Equal(0, answer.Dropped);
        Assert.Equal([Hours, Canteen], answer.Sources);
    }

    [Fact]
    public async Task A_statement_with_parts_missing_is_dropped()
    {
        var model = new Scripted("""{"statements":[null,{"text":"It closes at three."},{"text":"It closes at three.","source":1,"quote":"On Fridays it closes at three"}]}""");
        Answer answer = await (await HelperAsync(model)).AskAsync("closing time?");
        Assert.Single(answer.Statements);
        Assert.Equal(2, answer.Dropped);
    }
}
